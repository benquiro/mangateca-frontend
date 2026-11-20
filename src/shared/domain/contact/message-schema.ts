import { z } from 'zod'

export const MESSAGE_MAX_LENGTH = 2000

export const messageSchema = z
  .string()
  .trim()
  .min(1, 'Escribe tu mensaje.')
  .max(MESSAGE_MAX_LENGTH, 'Usa como máximo 2.000 caracteres.')
