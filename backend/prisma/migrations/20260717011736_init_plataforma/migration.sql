-- CreateEnum
CREATE TYPE "PapelUsuario" AS ENUM ('ALUNO', 'PROFESSOR', 'RESPONSAVEL', 'ADMIN');

-- CreateEnum
CREATE TYPE "TipoExercicio" AS ENUM ('MULTIPLA_ESCOLHA', 'VF', 'COMPLETE', 'ARRASTAR', 'RELACIONAR', 'IMAGEM', 'AUDIO', 'MATEMATICA', 'LEITURA');

-- CreateEnum
CREATE TYPE "NivelSimulado" AS ENUM ('FACIL', 'MEDIO', 'DIFICIL');

-- CreateTable
CREATE TABLE "Usuario" (
    "id" TEXT NOT NULL,
    "nome" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "senha_hash" TEXT NOT NULL,
    "papel" "PapelUsuario" NOT NULL DEFAULT 'ALUNO',
    "idioma_preferido" TEXT NOT NULL DEFAULT 'pt-BR',
    "avatar_id" TEXT,
    "criado_em" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Usuario_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Turma" (
    "id" TEXT NOT NULL,
    "nome" TEXT NOT NULL,
    "ano_letivo" INTEGER NOT NULL,
    "professor_id" TEXT NOT NULL,

    CONSTRAINT "Turma_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Matricula" (
    "id" TEXT NOT NULL,
    "aluno_id" TEXT NOT NULL,
    "turma_id" TEXT NOT NULL,
    "responsavel_id" TEXT,

    CONSTRAINT "Matricula_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Materia" (
    "id" TEXT NOT NULL,
    "nome" TEXT NOT NULL,

    CONSTRAINT "Materia_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Modulo" (
    "id" TEXT NOT NULL,
    "materia_id" TEXT NOT NULL,
    "ano" INTEGER NOT NULL,
    "titulo" TEXT NOT NULL,
    "ordem" INTEGER NOT NULL,

    CONSTRAINT "Modulo_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Aula" (
    "id" TEXT NOT NULL,
    "modulo_id" TEXT NOT NULL,
    "titulo" TEXT NOT NULL,
    "descricao" TEXT,
    "video_url" TEXT,
    "ordem" INTEGER NOT NULL,

    CONSTRAINT "Aula_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Aula_Traducao" (
    "id" TEXT NOT NULL,
    "aula_id" TEXT NOT NULL,
    "idioma" TEXT NOT NULL,
    "titulo" TEXT NOT NULL,
    "descricao" TEXT,
    "legenda_url" TEXT,

    CONSTRAINT "Aula_Traducao_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Exercicio" (
    "id" TEXT NOT NULL,
    "aula_id" TEXT,
    "tipo" "TipoExercicio" NOT NULL,
    "enunciado" TEXT NOT NULL,
    "dificuldade" INTEGER NOT NULL DEFAULT 1,
    "pontos_xp" INTEGER NOT NULL DEFAULT 10,

    CONSTRAINT "Exercicio_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Exercicio_Traducao" (
    "id" TEXT NOT NULL,
    "exercicio_id" TEXT NOT NULL,
    "idioma" TEXT NOT NULL,
    "enunciado" TEXT NOT NULL,
    "opcoes" JSONB,

    CONSTRAINT "Exercicio_Traducao_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Simulado" (
    "id" TEXT NOT NULL,
    "ano" INTEGER NOT NULL,
    "materia_id" TEXT NOT NULL,
    "nivel" "NivelSimulado" NOT NULL,
    "titulo" TEXT NOT NULL,

    CONSTRAINT "Simulado_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Simulado_Questao" (
    "id" TEXT NOT NULL,
    "simulado_id" TEXT NOT NULL,
    "exercicio_id" TEXT NOT NULL,
    "ordem" INTEGER NOT NULL,

    CONSTRAINT "Simulado_Questao_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Resposta" (
    "id" TEXT NOT NULL,
    "aluno_id" TEXT NOT NULL,
    "exercicio_id" TEXT NOT NULL,
    "resposta_dada" JSONB NOT NULL,
    "correta" BOOLEAN NOT NULL,
    "tempo_gasto" INTEGER,
    "respondido_em" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Resposta_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Progresso" (
    "id" TEXT NOT NULL,
    "aluno_id" TEXT NOT NULL,
    "referencia_id" TEXT NOT NULL,
    "percentual" DOUBLE PRECISION NOT NULL DEFAULT 0.0,
    "concluido_em" TIMESTAMP(3),

    CONSTRAINT "Progresso_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Conquista" (
    "id" TEXT NOT NULL,
    "codigo" TEXT NOT NULL,
    "nome" TEXT NOT NULL,
    "descricao" TEXT,
    "icone_url" TEXT,
    "criterio" JSONB,

    CONSTRAINT "Conquista_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Aluno_Conquista" (
    "id" TEXT NOT NULL,
    "aluno_id" TEXT NOT NULL,
    "conquista_id" TEXT NOT NULL,
    "obtida_em" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Aluno_Conquista_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Xp_Historico" (
    "id" TEXT NOT NULL,
    "aluno_id" TEXT NOT NULL,
    "origem" TEXT NOT NULL,
    "quantidade" INTEGER NOT NULL,
    "criado_em" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Xp_Historico_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Idioma" (
    "id" TEXT NOT NULL,
    "codigo" TEXT NOT NULL,
    "nome" TEXT NOT NULL,

    CONSTRAINT "Idioma_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Usuario_email_key" ON "Usuario"("email");

-- CreateIndex
CREATE UNIQUE INDEX "Materia_nome_key" ON "Materia"("nome");

-- CreateIndex
CREATE UNIQUE INDEX "Conquista_codigo_key" ON "Conquista"("codigo");

-- CreateIndex
CREATE UNIQUE INDEX "Idioma_codigo_key" ON "Idioma"("codigo");

-- AddForeignKey
ALTER TABLE "Turma" ADD CONSTRAINT "Turma_professor_id_fkey" FOREIGN KEY ("professor_id") REFERENCES "Usuario"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Matricula" ADD CONSTRAINT "Matricula_aluno_id_fkey" FOREIGN KEY ("aluno_id") REFERENCES "Usuario"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Matricula" ADD CONSTRAINT "Matricula_turma_id_fkey" FOREIGN KEY ("turma_id") REFERENCES "Turma"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Matricula" ADD CONSTRAINT "Matricula_responsavel_id_fkey" FOREIGN KEY ("responsavel_id") REFERENCES "Usuario"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Modulo" ADD CONSTRAINT "Modulo_materia_id_fkey" FOREIGN KEY ("materia_id") REFERENCES "Materia"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Aula" ADD CONSTRAINT "Aula_modulo_id_fkey" FOREIGN KEY ("modulo_id") REFERENCES "Modulo"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Aula_Traducao" ADD CONSTRAINT "Aula_Traducao_aula_id_fkey" FOREIGN KEY ("aula_id") REFERENCES "Aula"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Exercicio" ADD CONSTRAINT "Exercicio_aula_id_fkey" FOREIGN KEY ("aula_id") REFERENCES "Aula"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Exercicio_Traducao" ADD CONSTRAINT "Exercicio_Traducao_exercicio_id_fkey" FOREIGN KEY ("exercicio_id") REFERENCES "Exercicio"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Simulado" ADD CONSTRAINT "Simulado_materia_id_fkey" FOREIGN KEY ("materia_id") REFERENCES "Materia"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Simulado_Questao" ADD CONSTRAINT "Simulado_Questao_simulado_id_fkey" FOREIGN KEY ("simulado_id") REFERENCES "Simulado"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Simulado_Questao" ADD CONSTRAINT "Simulado_Questao_exercicio_id_fkey" FOREIGN KEY ("exercicio_id") REFERENCES "Exercicio"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Resposta" ADD CONSTRAINT "Resposta_aluno_id_fkey" FOREIGN KEY ("aluno_id") REFERENCES "Usuario"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Resposta" ADD CONSTRAINT "Resposta_exercicio_id_fkey" FOREIGN KEY ("exercicio_id") REFERENCES "Exercicio"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Progresso" ADD CONSTRAINT "Progresso_aluno_id_fkey" FOREIGN KEY ("aluno_id") REFERENCES "Usuario"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Aluno_Conquista" ADD CONSTRAINT "Aluno_Conquista_aluno_id_fkey" FOREIGN KEY ("aluno_id") REFERENCES "Usuario"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Aluno_Conquista" ADD CONSTRAINT "Aluno_Conquista_conquista_id_fkey" FOREIGN KEY ("conquista_id") REFERENCES "Conquista"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Xp_Historico" ADD CONSTRAINT "Xp_Historico_aluno_id_fkey" FOREIGN KEY ("aluno_id") REFERENCES "Usuario"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
