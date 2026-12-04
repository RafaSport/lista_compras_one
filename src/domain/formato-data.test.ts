import { describe, expect, it } from "vitest";

import { formatarData, formatarDataHora, formatarMes } from "./formato-data";

describe("formatarData", () => {
  it("formata ISO em dia, mês e ano", () => {
    // 15:00Z fica no mesmo dia em qualquer fuso entre -11 e +8.
    expect(formatarData("2026-12-01T15:00:00.000Z")).toBe("01/12/2026");
  });

  it("devolve traço para nulo", () => {
    expect(formatarData(null)).toBe("-");
  });

  it("devolve traço para data inválida", () => {
    expect(formatarData("nao-e-data")).toBe("-");
  });
});

describe("formatarDataHora", () => {
  it("inclui a hora", () => {
    expect(formatarDataHora("2026-12-01T15:00:00.000Z")).toContain("01/12/2026");
  });

  it("devolve traço para nulo", () => {
    expect(formatarDataHora(null)).toBe("-");
  });
});

describe("formatarMes", () => {
  it("converte o mês do agrupamento em rótulo curto", () => {
    expect(formatarMes("2026-12")).toBe("dez/2026");
    expect(formatarMes("2025-01")).toBe("jan/2025");
  });

  it("devolve a entrada quando o formato é inválido", () => {
    expect(formatarMes("abc")).toBe("abc");
    expect(formatarMes("2026-13")).toBe("2026-13");
  });
});
