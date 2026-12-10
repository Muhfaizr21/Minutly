package superadmin

import (
	"crypto/rand"
	"crypto/sha256"
	"database/sql"
	"encoding/hex"
	"fmt"
	"strings"
)

func (m *PostgresOpsModel) ListSupportTickets() ([]SupportTicketDTO, error) {
	rows, err := m.db.Query(`
		SELECT st.id::text, st.workspace_id::text, w.name, COALESCE(u.email, '-'), st.category, st.job_ref, st.technical_trace, st.priority, st.status
		FROM support_tickets st
		JOIN workspaces w ON w.id = st.workspace_id
		LEFT JOIN users u ON u.id = st.reporter_id
		ORDER BY CASE WHEN st.status = 'open' THEN 0 ELSE 1 END, st.created_at DESC
	`)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	out := make([]SupportTicketDTO, 0)
	for rows.Next() {
		var item SupportTicketDTO
		var prio, status string
		if err := rows.Scan(&item.ID, &item.WorkspaceID, &item.Workspace, &item.Reporter, &item.Category, &item.JobID, &item.TechnicalTrace, &prio, &status); err == nil {
			switch strings.ToLower(prio) {
			case "high":
				item.Priority = "Tinggi"
			case "low":
				item.Priority = "Rendah"
			default:
				item.Priority = "Sedang"
			}
			switch strings.ToLower(status) {
			case "resolved":
				item.Status = "Selesai"
			case "in_progress":
				item.Status = "Ditangani"
			default:
				item.Status = "Terbuka"
			}
			out = append(out, item)
		}
	}
	return out, rows.Err()
}

func (m *PostgresOpsModel) ResolveSupportTicket(ticketID, actorID string) error {
	res, err := m.db.Exec(`UPDATE support_tickets SET status = 'resolved' WHERE id::text = $1`, ticketID)
	if err != nil {
		return err
	}
	affected, _ := res.RowsAffected()
	if affected == 0 {
		return sql.ErrNoRows
	}
	_, _ = m.db.Exec(`
		INSERT INTO audit_logs (actor_id, action, target_type, target_id, reason, severity)
		VALUES ($1::uuid, 'RESOLVE_SUPPORT_TICKET', 'support_ticket', $2, 'Tiket dukungan diselesaikan oleh Superadmin', 'info')
	`, actorID, ticketID)
	return nil
}

func (m *PostgresOpsModel) PrepareImpersonationTarget(ticketID, workspaceID, reason, actorID string) (string, string, error) {
	wsID := strings.TrimSpace(workspaceID)
	if wsID == "" && strings.TrimSpace(ticketID) != "" {
		if err := m.db.QueryRow(`SELECT workspace_id::text FROM support_tickets WHERE id::text = $1`, ticketID).Scan(&wsID); err != nil {
			return "", "", err
		}
		_, _ = m.db.Exec(`UPDATE support_tickets SET impersonation_expires_at = NOW() + INTERVAL '15 minutes', status = 'in_progress' WHERE id::text = $1`, ticketID)
	}
	if wsID == "" {
		if err := m.db.QueryRow(`SELECT id::text FROM workspaces ORDER BY created_at ASC LIMIT 1`).Scan(&wsID); err != nil {
			return "", "", err
		}
	}

	var wsName string
	if err := m.db.QueryRow(`SELECT name FROM workspaces WHERE id::text = $1`, wsID).Scan(&wsName); err != nil {
		return "", "", err
	}

	_, _ = m.db.Exec(`
		INSERT INTO audit_logs (actor_id, action, target_type, target_id, reason, severity)
		VALUES ($1::uuid, 'START_READONLY_IMPERSONATION', 'workspace', $2, $3, 'critical')
	`, actorID, wsID, reason)

	return wsID, wsName, nil
}

func (m *PostgresOpsModel) GetSecurityOverview() (SecurityOverviewDTO, error) {
	out := SecurityOverviewDTO{
		BlockDisposableEmail: true,
		MaxUploadsPerHour:    15,
		BlockedIps:           make([]BlockedIpDTO, 0),
		ApiKeys:              make([]PartnerApiKeyDTO, 0),
	}

	sRows, err := m.db.Query(`SELECT setting_key, setting_value FROM system_settings`)
	if err == nil {
		for sRows.Next() {
			var k, v string
			if sRows.Scan(&k, &v) == nil {
				switch k {
				case "block_disposable_email":
					out.BlockDisposableEmail = !strings.EqualFold(v, "false")
				case "max_uploads_per_hour":
					var n int
					if _, sErr := fmt.Sscanf(v, "%d", &n); sErr == nil && n > 0 {
						out.MaxUploadsPerHour = n
					}
				}
			}
		}
		sRows.Close()
	}

	bRows, err := m.db.Query(`SELECT id::text, ip_address, reason, attempts, blocked_at FROM blocked_ips ORDER BY blocked_at DESC`)
	if err == nil {
		for bRows.Next() {
			var b BlockedIpDTO
			var ts sql.NullTime
			if bRows.Scan(&b.ID, &b.IpAddress, &b.Reason, &b.Attempts, &ts) == nil {
				if ts.Valid {
					b.BlockedAt = formatRelTime(ts.Time)
				}
				out.BlockedIps = append(out.BlockedIps, b)
			}
		}
		bRows.Close()
	}

	kRows, err := m.db.Query(`SELECT id::text, name, key_prefix, rate_limit_rpm, is_active, last_used_at FROM api_keys ORDER BY name ASC`)
	if err == nil {
		for kRows.Next() {
			var k PartnerApiKeyDTO
			var lu sql.NullTime
			if kRows.Scan(&k.ID, &k.Name, &k.Prefix, &k.RateLimitRpm, &k.Active, &lu) == nil {
				if lu.Valid {
					k.LastUsed = formatRelTime(lu.Time)
				} else {
					k.LastUsed = "Belum digunakan"
				}
				out.ApiKeys = append(out.ApiKeys, k)
			}
		}
		kRows.Close()
	}

	return out, nil
}

func (m *PostgresOpsModel) UpdateSecurityPolicy(blockDisposable bool, maxUploads int, actorID string) error {
	val := "false"
	if blockDisposable {
		val = "true"
	}
	_, err := m.db.Exec(`
		INSERT INTO system_settings (setting_key, setting_value, updated_at)
		VALUES ('block_disposable_email', $1, NOW()), ('max_uploads_per_hour', $2, NOW())
		ON CONFLICT (setting_key) DO UPDATE SET setting_value = EXCLUDED.setting_value, updated_at = NOW()
	`, val, fmt.Sprintf("%d", maxUploads))
	if err != nil {
		return err
	}
	_, _ = m.db.Exec(`
		INSERT INTO audit_logs (actor_id, action, target_type, target_id, reason, severity)
		VALUES ($1::uuid, 'UPDATE_SECURITY_POLICY', 'security', 'policy', $2, 'warning')
	`, actorID, fmt.Sprintf("block_disposable=%s, max_uploads_per_hour=%d", val, maxUploads))
	return nil
}

func (m *PostgresOpsModel) UnblockIP(ipID, actorID string) error {
	var ipAddr string
	err := m.db.QueryRow(`DELETE FROM blocked_ips WHERE id::text = $1 RETURNING ip_address`, ipID).Scan(&ipAddr)
	if err != nil {
		return err
	}
	_, _ = m.db.Exec(`
		INSERT INTO audit_logs (actor_id, action, target_type, target_id, reason, severity)
		VALUES ($1::uuid, 'UNBLOCK_IP', 'security', $2, 'IP dibuka blokirnya oleh Superadmin', 'warning')
	`, actorID, ipAddr)
	return nil
}

func (m *PostgresOpsModel) CreateAPIKey(name string, rateLimit int, actorID string) (PartnerApiKeyDTO, error) {
	rawBytes := make([]byte, 16)
	_, _ = rand.Read(rawBytes)
	plain := "mnt_live_" + hex.EncodeToString(rawBytes)
	prefix := plain[:14] + "••••"
	sum := sha256.Sum256([]byte(plain))
	keyHash := hex.EncodeToString(sum[:])

	var id string
	err := m.db.QueryRow(`
		INSERT INTO api_keys (name, key_prefix, key_hash, rate_limit_rpm, is_active)
		VALUES ($1, $2, $3, $4, TRUE)
		RETURNING id::text
	`, name, prefix, keyHash, rateLimit).Scan(&id)
	if err != nil {
		return PartnerApiKeyDTO{}, err
	}

	_, _ = m.db.Exec(`
		INSERT INTO audit_logs (actor_id, action, target_type, target_id, reason, severity)
		VALUES ($1::uuid, 'CREATE_API_KEY', 'api_key', $2, $3, 'warning')
	`, actorID, id, "Membuat API Key baru: "+name)

	return PartnerApiKeyDTO{
		ID:           id,
		Name:         name,
		Prefix:       prefix,
		RateLimitRpm: rateLimit,
		LastUsed:     "Baru dibuat",
		Active:       true,
		PlainKey:     plain,
	}, nil
}

func (m *PostgresOpsModel) ToggleAPIKey(keyID, actorID string) error {
	var active bool
	var name string
	if err := m.db.QueryRow(`UPDATE api_keys SET is_active = NOT is_active WHERE id::text = $1 RETURNING is_active, name`, keyID).Scan(&active, &name); err != nil {
		return err
	}
	_, _ = m.db.Exec(`
		INSERT INTO audit_logs (actor_id, action, target_type, target_id, reason, severity)
		VALUES ($1::uuid, 'TOGGLE_API_KEY', 'api_key', $2, $3, 'critical')
	`, actorID, name, fmt.Sprintf("API Key %s active=%v", name, active))
	return nil
}

func (m *PostgresOpsModel) ListAdminTeam() ([]InternalAdminUserDTO, error) {
	rows, err := m.db.Query(`
		SELECT u.id::text, u.name, u.email, ar.admin_role, ar.two_factor_enabled, u.last_login_ip, u.is_active
		FROM admin_roles ar
		JOIN users u ON u.id = ar.user_id
		ORDER BY CASE ar.admin_role WHEN 'root_owner' THEN 0 WHEN 'devops' THEN 1 WHEN 'finance' THEN 2 ELSE 3 END, u.created_at ASC
	`)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	out := make([]InternalAdminUserDTO, 0)
	for rows.Next() {
		var item InternalAdminUserDTO
		var roleDB string
		var active bool
		if err := rows.Scan(&item.ID, &item.Name, &item.Email, &roleDB, &item.TwoFactorEnabled, &item.LastLoginIp, &active); err == nil {
			switch roleDB {
			case "root_owner":
				item.Role = "Root Owner"
			case "devops":
				item.Role = "Pipeline DevOps"
			case "finance":
				item.Role = "Keuangan & Billing"
			default:
				item.Role = "Dukungan Pelanggan"
			}
			if active {
				item.Status = "Aktif"
			} else {
				item.Status = "Nonaktif"
			}
			out = append(out, item)
		}
	}
	return out, rows.Err()
}

func (m *PostgresOpsModel) InviteInternalAdmin(name, email, roleLabel, passwordHash, actorID string) error {
	tx, err := m.db.Begin()
	if err != nil {
		return err
	}
	defer func() { _ = tx.Rollback() }()

	roleDB := "support"
	switch {
	case strings.Contains(roleLabel, "DevOps"):
		roleDB = "devops"
	case strings.Contains(roleLabel, "Keuangan"):
		roleDB = "finance"
	case strings.Contains(roleLabel, "Root"):
		roleDB = "root_owner"
	}

	var defaultWsID string
	if err := tx.QueryRow(`SELECT id::text FROM workspaces ORDER BY created_at ASC LIMIT 1`).Scan(&defaultWsID); err != nil {
		return err
	}

	var userID string
	if err := tx.QueryRow(`
		INSERT INTO users (workspace_id, name, email, password_hash, role, job_title, timezone, is_active)
		VALUES ($1::uuid, $2, LOWER($3), $4, 'superadmin', $5, 'Asia/Jakarta', TRUE)
		RETURNING id::text
	`, defaultWsID, name, email, passwordHash, roleLabel).Scan(&userID); err != nil {
		return err
	}

	if _, err := tx.Exec(`
		INSERT INTO admin_roles (user_id, admin_role, permissions_json, two_factor_enabled)
		VALUES ($1::uuid, $2, '{}'::jsonb, FALSE)
	`, userID, roleDB); err != nil {
		return err
	}

	_, _ = tx.Exec(`
		INSERT INTO audit_logs (actor_id, action, target_type, target_id, reason, severity)
		VALUES ($1::uuid, 'INVITE_INTERNAL_ADMIN', 'admin_user', $2, $3, 'critical')
	`, actorID, email, "Mengundang operator internal role "+roleDB)

	return tx.Commit()
}

func (m *PostgresOpsModel) ToggleAdminStatus(targetUserID, actorID string) error {
	var adminRole string
	_ = m.db.QueryRow(`SELECT admin_role FROM admin_roles WHERE user_id::text = $1`, targetUserID).Scan(&adminRole)
	if adminRole == "root_owner" {
		return fmt.Errorf("Root Owner tidak dapat dinonaktifkan")
	}

	var active bool
	if err := m.db.QueryRow(`UPDATE users SET is_active = NOT is_active WHERE id::text = $1 RETURNING is_active`, targetUserID).Scan(&active); err != nil {
		return err
	}
	_, _ = m.db.Exec(`
		INSERT INTO audit_logs (actor_id, action, target_type, target_id, reason, severity)
		VALUES ($1::uuid, 'TOGGLE_ADMIN_STATUS', 'admin_user', $2, $3, 'critical')
	`, actorID, targetUserID, fmt.Sprintf("Status admin diubah active=%v", active))
	return nil
}
