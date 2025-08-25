package com.hemika.chatbot.controller;

import org.springframework.ai.chat.messages.Message;
import org.springframework.ai.chat.messages.SystemMessage;
import org.springframework.ai.chat.messages.UserMessage;
import org.springframework.ai.chat.prompt.Prompt;
import org.springframework.ai.openai.OpenAiChatModel;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.reactive.function.client.WebClientResponseException;
import reactor.core.publisher.Flux;
import reactor.core.publisher.Mono;

import java.time.Duration;
import java.util.List;
import java.util.Map;
import java.util.concurrent.atomic.AtomicLong;

@RestController
@RequestMapping("/api/v1/chat")
@CrossOrigin(origins = {"http://localhost:3000"})
public class ChatController {

  private final OpenAiChatModel chatModel;

  // simple throttle to avoid 429s
  private static final long MIN_GAP_MS = 1500;
  private final AtomicLong lastCallAt = new AtomicLong(0);

  @Autowired
  public ChatController(OpenAiChatModel chatModel) {
    this.chatModel = chatModel;
  }

  private Mono<Void> throttle() {
    long now = System.currentTimeMillis();
    long prev = lastCallAt.getAndSet(now);
    long waitMs = Math.max(0, MIN_GAP_MS - (now - prev));
    return Mono.delay(Duration.ofMillis(waitMs)).then();
  }

  // ---------- Non‑streaming (good for simple forms) ----------
  @PostMapping(value = "/completion", consumes = MediaType.APPLICATION_JSON_VALUE)
  public Mono<ResponseEntity<ChatResponseDto>> completion(@RequestBody ChatRequestDto req) {
    Message sys = new SystemMessage(
        req.systemPrompt() == null ? "You are a helpful assistant." : req.systemPrompt());
    Message usr = new UserMessage(req.message());
    Prompt prompt = new Prompt(List.of(sys, usr));

    return throttle()
        .then(Mono.fromSupplier(() -> chatModel.call(prompt)))
        .map(r -> ResponseEntity.ok(
            new ChatResponseDto(
                r.getResult().getOutput().getContent(),
                "openai",
                "gpt" // keep this simple to avoid model-introspection issues
            )))
        .onErrorResume(WebClientResponseException.class, e ->
            Mono.just(ResponseEntity.status(e.getStatusCode().value())
                .body(new ChatResponseDto(
                    "Upstream error: " + e.getMessage(), "openai", "error"))));
  }

  // ---------- Streaming as Server‑Sent Events (SSE) ----------
  @PostMapping(
      value = "/stream",
      consumes = MediaType.APPLICATION_JSON_VALUE,
      produces = MediaType.TEXT_EVENT_STREAM_VALUE
  )
  public Flux<String> stream(@RequestBody ChatRequestDto req) {
    Message sys = new SystemMessage(
        req.systemPrompt() == null ? "You are a helpful assistant." : req.systemPrompt());
    Message usr = new UserMessage(req.message());
    Prompt prompt = new Prompt(List.of(sys, usr));

    return throttle()
        .thenMany(chatModel.stream(prompt)
            .map(chunk -> chunk.getResult().getOutput().getContent()))
        .onErrorResume(WebClientResponseException.TooManyRequests.class, e ->
            Mono.delay(Duration.ofSeconds(2)).thenMany(
                chatModel.stream(prompt).map(c -> c.getResult().getOutput().getContent())
            )
        );
  }

  // ---------- Extra AI-related endpoints ----------
  @GetMapping("/info")
  public ResponseEntity<Map<String, Object>> info() {
    return ResponseEntity.ok(
        Map.of(
            "service", "ai-chat",
            "provider", "openai",
            "endpoints", List.of(
                "/api/v1/chat/completion",
                "/api/v1/chat/stream",
                "/api/v1/chat/summarize",
                "/api/v1/chat/ping"
            )
        )
    );
  }

  @PostMapping("/ping")
  public Mono<ResponseEntity<String>> ping() {
    Prompt prompt = new Prompt(List.of(
        new SystemMessage("You are concise."),
        new UserMessage("Reply with 'pong' only.")
    ));
    return Mono.fromSupplier(() -> chatModel.call(prompt))
        .map(r -> ResponseEntity.ok(r.getResult().getOutput().getContent()));
  }

  record SummarizeRequest(String text, Integer maxSentences) {}

  @PostMapping("/summarize")
  public Mono<ResponseEntity<String>> summarize(@RequestBody SummarizeRequest req) {
    int n = req.maxSentences() == null ? 2 : Math.max(1, Math.min(5, req.maxSentences()));
    Prompt prompt = new Prompt(List.of(
        new SystemMessage("Summarize the user text in " + n + " short sentence(s)."),
        new UserMessage(req.text() == null ? "" : req.text())
    ));
    return Mono.fromSupplier(() -> chatModel.call(prompt))
        .map(r -> ResponseEntity.ok(r.getResult().getOutput().getContent()));
  }
}

/** ----- DTOs (simple request/response payloads) ----- */
record ChatRequestDto(String message, String systemPrompt, String sessionId) {}
record ChatResponseDto(String content, String provider, String model) {}