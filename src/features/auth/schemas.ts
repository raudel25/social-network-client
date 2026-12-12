import { z } from "zod";

export const PASSWORD_MIN = 8;

export const signInSchema = z.object({
  username: z.string().trim().min(1, "Enter your username or email"),
  password: z.string().min(1, "Enter your password"),
  remember: z.boolean(),
});

export type SignInValues = z.infer<typeof signInSchema>;

export const signUpSchema = z
  .object({
    name: z.string().trim().min(1, "Enter your name").max(50, "At most 50 characters"),
    username: z
      .string()
      .trim()
      .min(3, "At least 3 characters")
      .max(30, "At most 30 characters")
      .regex(/^\S+$/, "No spaces"),
    email: z.string().trim().pipe(z.email("Enter a valid email")),
    password: z.string().min(PASSWORD_MIN, `At least ${PASSWORD_MIN} characters`),
    confirm: z.string(),
  })
  .refine((values) => values.password === values.confirm, {
    error: "The passwords don't match",
    path: ["confirm"],
  });

export type SignUpValues = z.infer<typeof signUpSchema>;
