import { QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor } from "@testing-library/react";
import { afterEach, vi } from "vitest";
import App from "./App";
import { criarQueryClient } from "./lib/query-client";

describe("App", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("renderiza o hub imediatamente com as variáveis validadas", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn<typeof fetch>().mockResolvedValue(new Response(null, { status: 401 })),
    );

    render(
      <QueryClientProvider client={criarQueryClient()}>
        <App />
      </QueryClientProvider>,
    );

    expect(screen.getByRole("heading", { name: "Atlus" })).toBeInTheDocument();
    expect(screen.getByTestId("ambiente")).toHaveTextContent("test");
    expect(screen.getByText("http://localhost:3000")).toBeInTheDocument();

    await waitFor(() => {
      expect(screen.getAllByRole("link", { name: "Entrar" }).length).toBeGreaterThan(0);
    });
  });
});
