import { expect, test, type Page } from "@playwright/test";

async function semScrollHorizontal(page: Page) {
  const larguras = await page.evaluate(() => ({
    conteudo: document.documentElement.scrollWidth,
    janela: window.innerWidth,
  }));
  expect(larguras.conteudo).toBeLessThanOrEqual(larguras.janela);
}

const ROTAS_PUBLICAS: Array<[string, string]> = [
  ["/login", "Entrar"],
  ["/cadastro", "Criar conta"],
  ["/confirmar-email", "Confirmar e-mail"],
  ["/esqueci-senha", "Recuperar senha"],
  ["/redefinir-senha?token=abc", "Redefinir senha"],
  ["/termos", "Termos de Uso"],
  ["/privacidade", "Política de Privacidade (LGPD)"],
  ["/403", "Acesso negado"],
];

test.describe("Telas de conta da M1 (360px+)", () => {
  for (const [rota, titulo] of ROTAS_PUBLICAS) {
    test(`rota ${rota} renderiza sem overflow horizontal`, async ({ page }) => {
      await page.route("**/auth/refresh", (route) =>
        route.fulfill({ status: 401, contentType: "application/json", body: "{}" }),
      );
      await page.goto(rota);
      await expect(page.getByRole("heading", { name: titulo })).toBeVisible();
      await semScrollHorizontal(page);
    });
  }

  test("rota privada /perfil redireciona para /login e volta após entrar, permitindo informar CPF", async ({
    page,
  }) => {
    let cpfAtual: string | null = null;

    await page.route("**/auth/refresh", (route) =>
      route.fulfill({ status: 401, contentType: "application/json", body: "{}" }),
    );
    await page.route("**/auth/login", (route) =>
      route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          accessToken: "tok-e2e",
          usuario: {
            id: "usr-1",
            nome: "Maria Silva",
            isPlatformAdmin: false,
            email: "maria@ufmt.br",
            rga: null,
            cpfMascarado: cpfAtual,
            emailVerificadoEm: "2026-10-01T10:00:00.000Z",
            criadoEm: "2026-10-01T10:00:00.000Z",
            vinculos: [],
            pedidosEntrada: [],
          },
        }),
      }),
    );
    await page.route("**/me/cpf", (route) => {
      cpfAtual = "*.982.247-";
      return route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({ cpfMascarado: cpfAtual }),
      });
    });
    await page.route("**/me", (route) =>
      route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          id: "usr-1",
          nome: "Maria Silva",
          isPlatformAdmin: false,
          email: "maria@ufmt.br",
          rga: null,
          cpfMascarado: cpfAtual,
          emailVerificadoEm: "2026-10-01T10:00:00.000Z",
          criadoEm: "2026-10-01T10:00:00.000Z",
          vinculos: [],
          pedidosEntrada: [],
        }),
      }),
    );

    await page.goto("/perfil");
    await expect(page).toHaveURL(/\/login$/);
    await expect(page.getByRole("heading", { name: "Entrar" })).toBeVisible();

    await page.getByLabel("E-mail").fill("maria@ufmt.br");
    await page.getByLabel("Senha").fill("SenhaForte@123");
    await page.getByRole("button", { name: "Entrar" }).click();

    await expect(page).toHaveURL(/\/perfil$/);
    await expect(page.getByRole("heading", { name: "Minha conta" })).toBeVisible();
    await semScrollHorizontal(page);

    await page.getByRole("button", { name: "Informar CPF" }).click();
    await expect(page.getByRole("dialog")).toBeVisible();
    await page.getByRole("textbox", { name: "CPF" }).fill("52998224725");
    await page.getByRole("checkbox").check();
    await page.getByRole("button", { name: "Confirmar CPF" }).click();

    await expect(page.getByText("*.982.247-")).toBeVisible();
  });
});
