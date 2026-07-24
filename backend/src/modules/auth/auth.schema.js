// src/modules/auth/auth.schema.js
const { z } = require('zod');

const registrarSchema = z.object({
  body: z.object({
    nome: z.string({ required_error: "Nome é obrigatório" })
      .min(3, "O nome deve ter pelo menos 3 letras")
      .max(100, "O nome é grande demais"),
      
    email: z.string({ required_error: "E-mail é obrigatório" })
      .email("Formato de e-mail inválido"),
      
    senha: z.string({ required_error: "Senha é obrigatória" })
      .min(6, "A senha deve ter no mínimo 6 caracteres")
      .max(50, "A senha é muito longa"),
      
    data_nascimento: z.string().datetime().optional()
      .or(z.string().regex(/^\d{4}-\d{2}-\d{2}/, "Formato de data inválido (Use YYYY-MM-DD)")).optional(),
      
    nome_responsavel: z.string({ required_error: "Nome do responsável é obrigatório na LGPD" })
      .min(3, "O nome do responsável deve ter pelo menos 3 letras")
  })
});

const loginSchema = z.object({
  body: z.object({
    email: z.string({ required_error: "E-mail é obrigatório" }).email("Formato de e-mail inválido"),
    senha: z.string({ required_error: "Senha é obrigatória" }).min(1, "Senha não pode estar vazia")
  })
});

module.exports = { registrarSchema, loginSchema };