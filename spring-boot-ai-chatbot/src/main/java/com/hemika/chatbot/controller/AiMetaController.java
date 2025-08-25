package com.hemika.chatbot.controller;

import org.springframework.ai.chat.messages.Message;
import org.springframework.ai.chat.messages.SystemMessage;
import org.springframework.ai.chat.messages.UserMessage;
import org.springframework.ai.chat.prompt.Prompt;
import org.springframework.ai.openai.OpenAiChatModel;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.*;
import reactor.core.publisher.Mono;

import java.time.Instant;
import java.util.List;

@RestController
@RequestMapping("/api/v1")
@CrossOrigin(origins = {"http://localhost:3000"})
public class AiMetaController {

  private final OpenAiChatModel chatModel;

  @Value("${spring.ai.openai.chat.options.model:gpt-3.5-turbo}")
  private String configuredModel;

  @Autowired
  public AiMetaController(OpenAiChatModel chatModel) {
    this.chatModel = chatModel;
  }

  // Simple info endpoint: tells which provider/model backend is using
  @GetMapping("/chat/models")
  public ModelInfo models() {
    return new ModelInfo("openai", configuredModel);
  }

  // Sanity check: makes a quick AI call to verify connection works
  @PostMapping(
      value = "/chat/sanity",
      consumes = MediaType.APPLICATION_JSON_VALUE,
      produces = MediaType.APPLICATION_JSON_VALUE
  )
  public Mono<SanityResp> sanity(@RequestBody SanityReq req) {
    String msg = (req.message() == null || req.message().isBlank()) ? "Say OK" : req.message();

    Message sys = new SystemMessage("You are a concise assistant. Reply in one short sentence.");
    Message usr = new UserMessage(msg);
    Prompt prompt = new Prompt(List.of(sys, usr));

    long t0 = System.currentTimeMillis();
    return Mono.fromSupplier(() -> chatModel.call(prompt))
        .map(r -> new SanityResp(
            r.getResult().getOutput().getContent(),
            System.currentTimeMillis() - t0,
            configuredModel,
            Instant.now().toString()
        ));
  }

  // ---- DTOs ----
  public record ModelInfo(String provider, String model) {}
  public record SanityReq(String message) {}
  public record SanityResp(String content, long latencyMs, String model, String at) {}
}