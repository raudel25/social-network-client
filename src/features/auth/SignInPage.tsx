import { zodResolver } from "@hookform/resolvers/zod";
import {
  Alert,
  Button,
  Checkbox,
  FormControlLabel,
  Link,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import { useMutation } from "@tanstack/react-query";
import { Controller, useForm } from "react-hook-form";
import { Link as RouterLink } from "react-router-dom";
import { authApi } from "./api";
import { AuthLayout } from "./components/AuthLayout";
import { PasswordField } from "./components/PasswordField";
import { signInSchema, type SignInValues } from "./schemas";
import { useSession } from "./session";

export default function SignInPage() {
  const { signIn } = useSession();

  const { register, control, handleSubmit, formState } = useForm<SignInValues>({
    resolver: zodResolver(signInSchema),
    defaultValues: { username: "", password: "", remember: true },
  });

  const login = useMutation({
    mutationFn: ({ username, password }: SignInValues) => authApi.login({ username, password }),
    meta: { inlineError: true },
    // RedirectIfAuthenticated takes the user back where they were going.
    onSuccess: (session, { remember }) => signIn(session, remember),
  });

  return (
    <AuthLayout title="Welcome back" subtitle="Sign in to see what your people are posting.">
      <Stack
        component="form"
        spacing={2.5}
        noValidate
        onSubmit={(event) => void handleSubmit((values) => login.mutate(values))(event)}
      >
        {login.error && <Alert severity="error">{login.error.message}</Alert>}
        <TextField
          {...register("username")}
          label="Username or email"
          autoComplete="username"
          autoFocus
          error={!!formState.errors.username}
          helperText={formState.errors.username?.message}
        />
        <PasswordField
          {...register("password")}
          label="Password"
          autoComplete="current-password"
          error={!!formState.errors.password}
          helperText={formState.errors.password?.message}
        />
        <Controller
          name="remember"
          control={control}
          render={({ field }) => (
            <FormControlLabel
              label="Keep me signed in"
              control={
                <Checkbox
                  checked={field.value}
                  onChange={(event) => field.onChange(event.target.checked)}
                />
              }
            />
          )}
        />
        <Button type="submit" variant="contained" size="large" disabled={login.isPending}>
          {login.isPending ? "Signing in…" : "Sign in"}
        </Button>
        <Typography color="text.secondary" textAlign="center">
          New here?{" "}
          <Link component={RouterLink} to="/auth/register">
            Create an account
          </Link>
        </Typography>
      </Stack>
    </AuthLayout>
  );
}
