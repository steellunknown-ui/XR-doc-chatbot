import { NextResponse, NextRequest } from "next/server";

export async function POST(req: NextRequest) {
  try {
    const apiKey = process.env.OPENROUTER_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: "OPENROUTER_API_KEY is not configured in environment variables." },
        { status: 500 }
      );
    }

    const { message, docText, docName, model, mode } = (await req.json()) as {
      message?: string;
      docText?: string;
      docName?: string;
      model?: string;
      mode?: "chat" | "summarize";
    };

    const userPrompt =
      mode === "summarize"
        ? `Summarize the uploaded document "${docName || "document"}" into 5 concise bullet points and 3 key action items.`
        : (message || "").trim();

    if (!userPrompt) {
      return NextResponse.json({ error: "Message is required" }, { status: 400 });
    }

    const messages: Array<{ role: "system" | "user"; content: string }> = [
      {
        role: "system",
        content:
          "You are XR DocBot, an intelligent document assistant. Answer clearly using the uploaded document context when provided.",
      },
    ];

    if (docText && docText.trim().length > 0) {
      messages.push({
        role: "system",
        content: `Uploaded Document (${docName || "file"}):\n""\n${docText.slice(0, 12000)}\n""\`,
      });
    }

    messages.push({ role: "user", content: userPrompt });

    const res = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
        "HTTP-Referer": "https://pipeline-xr.com",
        "X-Title": "XR DocBot Demo",
      },
      body: JSON.stringify({
        model: model || "nvidia/nemotron-3-ultra-550b-a55b:free",
        messages,
        temperature: 0.3,
        max_tokens: 900,
        reasoning: { effort: "minimal", exclude: true },
      }),
    });

    const data = await res.json();
    if (!res.ok) {
      return NextResponse.json(
        { error: data?.error?.message || `OpenRouter error (${res.status})` },
        { status: res.status }
      );
    }

    const replyText: string = data.choices?.[0]?.message?.content || "No response generated.";

    return NextResponse.json({
      reply: replyText,
      model: model || "nvidia/nemotron-3-ultra-550b-a55b:free",
    });
  } catch (error: unknown) {
    const errMsg = error instanceof Error ? error.message : "Internal server error";
    return NextResponse.json({ error: errMsg }, { status: 500 });
  }
}


export async function POST(req: Request) {
  try {
    const apiKey = process.env.OPENROUTER_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: "OPENROUTER_API_KEY is not configured in environment variables." },
        { status: 500 }
      );
    }

    const { message, docText, docName, model, mode } = (await req.json()) as {
      message?: string;
      docText?: string;
      docName?: string;
      model?: string;
      mode?: "chat" | "summarize";
    };

    const userPrompt =
      mode === "summarize"
        ? `Summarize the uploaded document "${docName || "document"}" into 5 concise bullet points and 3 key action items.`
        : (message || "").trim();

    if (!userPrompt) {
      return NextResponse.json({ error: "Message is required" }, { status: 400 });
    }

    const messages: Array<{ role: "system" | "user"; content: string }> = [
      {
        role: "system",
        content:
          "You are XR DocBot, an intelligent document assistant. Answer clearly using the uploaded document context when provided.",
      },
    ];

    if (docText && docText.trim().length > 0) {
      messages.push({
        role: "system",
        content: `Uploaded Document (${docName || "file"}):\n"""\n${docText.slice(0, 12000)}\n"""`,
      });
    }

    messages.push({ role: "user", content: userPrompt });

    const res = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
        "HTTP-Referer": "https://pipeline-xr.com",
        "X-Title": "XR DocBot Demo",
      },
      body: JSON.stringify({
        model: model || "nvidia/nemotron-3-ultra-550b-a55b:free",
        messages,
        temperature: 0.3,
        max_tokens: 900,
        reasoning: { effort: "minimal", exclude: true },
      }),
    });

    const data = await res.json();
    if (!res.ok) {
      return NextResponse.json(
        { error: data?.error?.message || `OpenRouter error (${res.status})` },
        { status: res.status }
      );
    }

    const replyText: string = data.choices?.[0]?.message?.content || "No response generated.";

    return NextResponse.json({
      reply: replyText,
      model: model || "nvidia/nemotron-3-ultra-550b-a55b:free",
    });
  } catch (error: unknown) {
    const errMsg = error instanceof Error ? error.message : "Internal server error";
    return NextResponse.json({ error: errMsg }, { status: 500 });
  }
}
