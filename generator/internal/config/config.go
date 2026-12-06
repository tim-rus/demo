package config

import (
	"log/slog"
	"net"
	"os"
	"strconv"
	"strings"
)

const (
	defaultNatsHost    = "localhost"
	defaultNatsPort    = 4222
	defaultSubjectName = "queue.message"
)

// Config holds the generator configuration.
type Config struct {
	NatsURL string
	Subject string
}

// Load reads the generator configuration from the environment.
func Load() Config {
	host := strings.TrimSpace(os.Getenv("NATS_HOST"))
	if host == "" {
		host = defaultNatsHost
	}
	port := intEnv("NATS_PORT", defaultNatsPort)

	subject := strings.TrimSpace(os.Getenv("NATS_SUBJECT"))
	if subject == "" {
		subject = defaultSubjectName
	}

	return Config{
		NatsURL: "nats://" + net.JoinHostPort(host, strconv.Itoa(port)),
		Subject: subject,
	}
}

func intEnv(key string, fallback int) int {
	raw := strings.TrimSpace(os.Getenv(key))
	if raw == "" {
		return fallback
	}
	value, err := strconv.Atoi(raw)
	if err != nil {
		slog.Warn("env var not an integer, falling back to default", "key", key, "value", raw, "default", fallback)
		return fallback
	}
	return value
}
