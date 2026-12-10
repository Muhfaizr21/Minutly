package views

import (
	"encoding/json"
	"net/http"
)

// APIEnvelope standardizes all JSON responses from the Golang MVC backend.
type APIEnvelope struct {
	Success bool        `json:"success"`
	Message string      `json:"message,omitempty"`
	Data    interface{} `json:"data,omitempty"`
	Error   string      `json:"error,omitempty"`
}

// JSON writes a JSON payload with the given HTTP status code.
func JSON(w http.ResponseWriter, statusCode int, payload APIEnvelope) {
	w.Header().Set("Content-Type", "application/json; charset=utf-8")
	w.WriteHeader(statusCode)
	_ = json.NewEncoder(w).Encode(payload)
}

// OK writes a 200 OK JSON envelope.
func OK(w http.ResponseWriter, message string, data interface{}) {
	JSON(w, http.StatusOK, APIEnvelope{
		Success: true,
		Message: message,
		Data:    data,
	})
}

// Created writes a 201 Created JSON envelope.
func Created(w http.ResponseWriter, message string, data interface{}) {
	JSON(w, http.StatusCreated, APIEnvelope{
		Success: true,
		Message: message,
		Data:    data,
	})
}

// Fail writes an error JSON envelope with the specified HTTP status code.
func Fail(w http.ResponseWriter, statusCode int, errMsg string) {
	JSON(w, statusCode, APIEnvelope{
		Success: false,
		Error:   errMsg,
	})
}
