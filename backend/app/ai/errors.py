class AIFailure(Exception):
    """Raised when the AI provider cannot produce a valid structured result."""

    def __init__(self, message: str, *, provider: str = "unknown", retries_used: int = 0):
        super().__init__(message)
        self.message = message
        self.provider = provider
        self.retries_used = retries_used