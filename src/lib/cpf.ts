/** Remove qualquer caractere não numérico, limitando a 11 dígitos. */
export function limparCpf(bruto: string): string {
  return bruto.replace(/\D/g, "").slice(0, 11);
}

/** Formata progressivamente um CPF no padrão `000.000.000-00`. */
export function formatarCpf(valor: string): string {
  const d = limparCpf(valor);
  if (d.length <= 3) return d;
  if (d.length <= 6) return `${d.slice(0, 3)}.${d.slice(3)}`;
  if (d.length <= 9) return `${d.slice(0, 3)}.${d.slice(3, 6)}.${d.slice(6)}`;
  return `${d.slice(0, 3)}.${d.slice(3, 6)}.${d.slice(6, 9)}-${d.slice(9)}`;
}

function calcularDigito(base: string, pesoInicial: number): number {
  let soma = 0;
  for (let i = 0; i < base.length; i++) {
    soma += Number(base[i]) * (pesoInicial - i);
  }
  const resto = (soma * 10) % 11;
  return resto === 10 ? 0 : resto;
}

/** Valida formato, sequências repetidas e dígitos verificadores (mod 11). */
export function validarCpf(bruto: string): boolean {
  if (/[^\d.\-\s]/.test(bruto)) return false;
  const d = bruto.replace(/\D/g, "");
  if (d.length !== 11 || /^(\d)\1{10}$/.test(d)) return false;

  const dv1 = calcularDigito(d.slice(0, 9), 10);
  const dv2 = calcularDigito(d.slice(0, 10), 11);
  return dv1 === Number(d[9]) && dv2 === Number(d[10]);
}

/** Mascara os 11 dígitos no formato `*.456.789-`. */
export function mascararCpf(digitos: string): string {
  const d = limparCpf(digitos);
  return `*.${d.slice(3, 6)}.${d.slice(6, 9)}-`;
}
