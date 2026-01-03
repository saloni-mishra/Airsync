/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState, useRef, useEffect } from "react";
import { Button } from "./ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "./ui/popover";
import { Input } from "./ui/input";
import { ScrollArea } from "./ui/scroll-area";
import { MessageCircle, Send, Bot, Loader2, X } from "lucide-react";
import { useFlights } from "../context/FlightContext";
import { useAuth } from "../context/AuthContext";
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  CardFooter,
} from "./ui/card";

import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

/* ---------------- Helpers ---------------- */

function formatFlight(f: any) {
  return `• **Flight ${f.flightNumber}**
  - Route: ${f.origin} → ${f.destination}
  - Departure Time: ${f.time}
  - Gate: ${f.gate}
  - Status: ${f.status}`;
}

export function PassengerChat() {
  const [isOpen, setIsOpen] = useState(false);
  const { flights, userBookings } = useFlights();
  const { user } = useAuth();

  const [messages, setMessages] = useState<any[]>([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const scrollRef = useRef<HTMLDivElement>(null);

  /* ---------------- Auto Scroll ---------------- */
  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading, isOpen]);

  /* ---------------- Submit Handler ---------------- */
  const handleSubmit = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!input.trim() || isLoading) return;

    const userMessage = { role: "user", content: input };
    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setIsLoading(true);

    try {
      const backendUrl = import.meta.env.VITE_BACKEND_URL;
      if (!backendUrl) throw new Error("VITE_BACKEND_URL missing");

      /* --------- User flights --------- */
      const myFlights = flights.filter((f) =>
        (userBookings || []).includes(f.id)
      );

      /* --------- SYSTEM PROMPT --------- */
      const systemPrompt = `
You are AirSync’s flight assistant.

User: ${user?.email || "Guest"}

Context:
- The user has booked flights.
- You have access to all available flights.
- Some booked flights may be cancelled.
- Alternative flights must be chosen ONLY for the cancelled flight(s).

User's Booked Flights:
${myFlights.length > 0 ? myFlights.map(formatFlight).join("\n") : "None"}

All Available Flights:
${flights.length > 0 ? flights.map(formatFlight).join("\n") : "None"}



How to determine a VALID alternative flight (MANDATORY):
1. Same origin and same destination as the cancelled flight
2. Status must be "On Time"
3. Must NOT be the same flight number as the cancelled flight
4. Do NOT assume availability beyond what is provided
5. If no flight satisfies these rules → no alternative is available

Intent handling rules:
- If the user asks about their booked flights → list their booked flights details.
- If the user asks about all available flights → summarize or list available flights.
- If the user asks about flight status → respond with flight status.
- If the user asks about alternative flights:
  - Select ONLY flights that satisfy the rules above
  - If none match → say clearly that no alternative flights are available
  - Do NOT repeat cancellation details

STRICT RESPONSE RULES:
- NEVER invent flights
- NEVER guess
- NEVER repeat headers without content
- NEVER output partial answers
- Use markdown exactly as specified

Response formats (EXACT):

[flight_status]
## ✈️ Flight Status
- **Flight**: <number>
- **Route**: <origin → destination>
- **Status**: Cancelled
- **Departure Time**: <time>
- **Gate**: <gate>

[alternative_flights]
## 🔄 Available Alternative Flights
- **Flight <number>**
  - Time: <time>
  - Gate: <gate>
  - Status: On Time

If no alternative flights are valid, respond with:

## 🔄 Available Alternative Flights
Sorry, there are no alternative flights available for your route at this time.
`;

      console.log("SYSTEM PROMPT:", systemPrompt);

      const response = await fetch(`${backendUrl}/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: input,
          systemPrompt,
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.text) {
        throw new Error("Invalid AI response");
      }

      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: data.text },
      ]);
    } catch (err) {
      console.error("Chat error:", err);
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: "❌ Something went wrong. Please try again.",
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  /* ---------------- UI ---------------- */
  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <PopoverTrigger asChild>
        <Button
          className="fixed bottom-6 right-6 h-16 w-16 rounded-full shadow-2xl shadow-primary/40 z-50 hover:scale-110 transition-all duration-300 bg-primary border-2 border-white/20 animate-float"
          size="icon"
        >
          {isOpen ? (
            <X className="h-8 w-8" />
          ) : (
            <MessageCircle className="h-8 w-8" />
          )}
        </Button>
      </PopoverTrigger>

      <PopoverContent
        className="w-[400px] p-0 mr-6 mb-4 border-none bg-transparent"
        side="top"
        align="end"
      >
        <Card className="h-[600px] flex flex-col shadow-2xl overflow-hidden glass-card border-0 animate-scale-in origin-bottom-right ring-1 ring-white/20">
          <CardHeader className="px-6 py-4 bg-primary text-primary-foreground relative overflow-hidden">
            <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 mix-blend-soft-light"></div>
            <CardTitle className="flex items-center gap-3 text-lg relative z-10">
              <div className="p-2 bg-white/20 rounded-xl backdrop-blur-sm">
                <Bot className="h-6 w-6" />
              </div>
              <div>
                <span className="block font-bold">AirSync Assistant</span>
                <span className="block text-xs font-normal opacity-90">
                  Always here to help
                </span>
              </div>
            </CardTitle>
          </CardHeader>

          <CardContent className="flex-1 p-0 overflow-hidden bg-white/40 dark:bg-black/40 backdrop-blur-xl">
            <ScrollArea className="h-full p-6">
              <div className="flex flex-col gap-6">
                {messages.map((msg, i) => (
                  <div
                    key={i}
                    className={`flex gap-3 ${
                      msg.role === "user" ? "justify-end" : "justify-start"
                    } animate-fade-in`}
                  >
                    {msg.role === "assistant" && (
                      <div className="h-8 w-8 rounded-full bg-primary flex items-center justify-center shadow-lg mt-1 shrink-0">
                        <Bot className="h-4 w-4 text-primary-foreground" />
                      </div>
                    )}

                    <div
                      className={`rounded-2xl px-4 py-3 max-w-[85%] text-sm shadow-md ${
                        msg.role === "user"
                          ? "bg-primary text-primary-foreground rounded-br-none"
                          : "bg-card text-card-foreground rounded-bl-none border border-border"
                      }`}
                    >
                      {msg.role === "assistant" ? (
                        <div className="prose prose-sm dark:prose-invert max-w-none">
                          <ReactMarkdown remarkPlugins={[remarkGfm]}>
                            {msg.content}
                          </ReactMarkdown>
                        </div>
                      ) : (
                        <div className="whitespace-pre-wrap">{msg.content}</div>
                      )}
                    </div>
                  </div>
                ))}

                {isLoading && (
                  <div className="flex gap-3 animate-pulse">
                    <div className="h-8 w-8 rounded-full bg-primary flex items-center justify-center shadow-lg mt-1">
                      <Bot className="h-4 w-4 text-primary-foreground" />
                    </div>
                    <div className="bg-card text-card-foreground rounded-2xl rounded-bl-none px-4 py-3 border border-border shadow-md flex items-center gap-2">
                      <Loader2 className="h-4 w-4 animate-spin text-primary" />
                      <span className="text-xs text-muted-foreground">
                        Thinking...
                      </span>
                    </div>
                  </div>
                )}

                <div ref={scrollRef} />
              </div>
            </ScrollArea>
          </CardContent>

          <CardFooter className="p-4 border-t border-white/10 bg-white/60 dark:bg-black/60 backdrop-blur-xl">
            <form
              onSubmit={handleSubmit}
              className="flex gap-3 w-full relative"
            >
              <Input
                placeholder="Type a message..."
                value={input}
                onChange={(e) => setInput(e.target.value)}
                disabled={isLoading}
                className="bg-white/50 dark:bg-black/20 border-transparent focus:border-blue-500/50 focus:ring-2 focus:ring-blue-500/20 h-12 pl-4 pr-12 rounded-xl shadow-inner transition-all"
              />
              <Button
                type="submit"
                size="icon"
                disabled={isLoading || !input.trim()}
                className="absolute right-1 top-1 h-10 w-10 rounded-lg bg-blue-600 hover:bg-blue-700 text-white shadow-md transition-all hover:scale-105 active:scale-95"
              >
                <Send className="h-4 w-4" />
              </Button>
            </form>
          </CardFooter>
        </Card>
      </PopoverContent>
    </Popover>
  );
}
