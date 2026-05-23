import { z } from "zod";
import { signInSchema, signUpSchema } from "@/lib/validations/auth";

export type SignInInput = z.infer<typeof signInSchema>;
export type SignUpInput = z.infer<typeof signUpSchema>;
