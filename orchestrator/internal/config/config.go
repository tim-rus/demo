package config

import (
	"fmt"
	"net"
	"os"
	"strconv"
	"strings"
)

const (
	defaultWorkersLimit = 2
	// defaultRunnerImage is built from docker/runner.Dockerfile.
	defaultRunnerImage = "runner:latest"
	defaultHost        = "localhost"
	defaultPort        = 8084
	defaultNatsHost    = "localhost"
	defaultNatsPort    = 4222
)

// Config holds the orchestrator configuration.
type Config struct {
	Host         string
	Port         int
	WorkersLimit int
	RunnerImage  string
	NatsURL      string
}

// Load reads the orchestrator configuration from the environment.
func Load() (Config, error) {
	limit, err := intEnv("ORCHESTRATOR_LIMIT", defaultWorkersLimit)
	if err != nil {
		return Config{}, err
	}
	if limit < 1 {
		return Config{}, fmt.Errorf("ORCHESTRATOR_LIMIT must be >= 1, got %d", limit)
	}

	image := strings.TrimSpace(os.Getenv("ORCHESTRATOR_RUNNER_IMAGE"))
	if image == "" {
		image = defaultRunnerImage
	}

	natsHost := strings.TrimSpace(os.Getenv("NATS_HOST"))
	if natsHost == "" {
		natsHost = defaultNatsHost
	}
	natsPort, err := intEnv("NATS_PORT", defaultNatsPort)
	if err != nil {
		return Config{}, err
	}

	host := strings.TrimSpace(os.Getenv("ORCHESTRATOR_HOST"))
	if host == "" {
		host = defaultHost
	}
	port, err := intEnv("ORCHESTRATOR_PORT", defaultPort)
	if err != nil {
		return Config{}, err
	}

	return Config{
		Host:         host,
		Port:         port,
		WorkersLimit: limit,
		RunnerImage:  image,
		NatsURL:      "nats://" + net.JoinHostPort(natsHost, strconv.Itoa(natsPort)),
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
