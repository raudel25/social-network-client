import { zodResolver } from "@hookform/resolvers/zod";
import { Alert, Button, Link, Stack, TextField, Typography } from "@mui/material";
import { useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { Link as RouterLink } from "react-router-dom";
import { authApi } from "./api";
import { AuthLayout } from "./components/AuthLayout";
import { PasswordField } from "./components/PasswordField";
import { PASSWORD_MIN, signUpSchema, type SignUpValues } from "./schemas";
import { useSession } from "./session";

export default function SignUpPage() {
  const { signIn } = useSession();

  const { register, handleSubmit, formState } = useForm<SignUpValues>({
    resolver: zodResolver(signUpSchema),
    defaultValues: { name: "", username: "", email: "", password: "", confirm: "" },
  });
  const { errors } = formState;

  const signUp = useMutation({
    mutationFn: ({ confirm: _, ...registration }: SignUpValues) => authApi.register(registration),
    meta: { inlineError: true },
    onSuccess: (session) => signIn(session, true),
  });

  return (
    <AuthLayout title="Create your account" subtitle="It takes less than a minute.">
      <Stack
        component="form"
        spacing={2.5}
        noValidate
        onSubmit={(event) => void handleSubmit((values) => signUp.mutate(values))(event)}
      >
        {signUp.error && <Alert severity="error">{signUp.error.message}</Alert>}
        <TextField
          {...register("name")}
          label="Name"
          autoComplete="name"
          autoFocus
          error={!!errors.name}
          helperText={errors.name?.message}
        />
        <TextField
          {...register("username")}
          label="Username"
          autoComplete="username"
          error={!!errors.username}
          helperText={errors.username?.message}
        />
        <TextField
          {...register("email")}
          label="Email"
          type="email"
          autoComplete="email"
          error={!!errors.email}
          helperText={errors.email?.message}
        />
        <PasswordField
          {...register("password")}
          label="Password"
          autoComplete="new-password"
          error={!!errors.password}
          helperText={errors.password?.message ?? `At least ${PASSWORD_MIN} characters`}
        />
        <PasswordField
          {...register("confirm")}
          label="Confirm password"
          autoComplete="new-password"
          error={!!errors.confirm}
          helperText={errors.confirm?.message}
        />
        <Button type="submit" variant="contained" size="large" disabled={signUp.isPending}>
          {signUp.isPending ? "Creating account…" : "Create account"}
        </Button>
        <Typography color="text.secondary" textAlign="center">
          Already have an account?{" "}
          <Link component={RouterLink} to="/auth/login">
            Sign in
          </Link>
        </Typography>
      </Stack>
    </AuthLayout>
  );
}
