package config

import (
	"fmt"
	"os"
	"strconv"
	"strings"
)

const (
	defaultNatsHost = "localhost"
	defaultNatsPort = 4222
)

// Config holds the generator configuration.
type Config struct {
	NatsURL string
}

// Load reads the generator configuration from the environment.
func Load() (Config, error) {
	host := strings.TrimSpace(os.Getenv("NATS_HOST"))
	if host == "" {
		host = defaultNatsHost
	}
	port, err := intEnv("NATS_PORT", defaultNatsPort)
	if err != nil {
		return Config{}, err
	}

	return Config{
		NatsURL: fmt.Sprintf("nats://%s:%d", host, port),
	}, nil
}

func intEnv(key string, fallback int) (int, error) {
	raw := strings.TrimSpace(os.Getenv(key))
	if raw == "" {
		return fallback, nil
	}
	value, err := strconv.Atoi(raw)
	if err != nil {
		return 0, fmt.Errorf("%s must be an integer, got %q", key, raw)
	}
	return value, nil
}
