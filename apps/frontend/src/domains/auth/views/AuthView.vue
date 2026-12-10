<script setup lang="ts">
import { computed, ref } from "vue";
import { useRouter } from "vue-router";
import { z } from "zod";
import Button from "@/components/ui/button/Button.vue";
import Input from "@/components/ui/input/Input.vue";
import { useAuthStore } from "../stores/auth.store";

const router = useRouter();
const auth = useAuthStore();
const mode = ref<"login" | "register">("login");
const email = ref("");
const password = ref("");
const confirmPassword = ref("");
const fieldError = ref<string | null>(null);

const heading = computed(() =>
  mode.value === "login" ? "Sign in" : "Create account",
);

function switchMode(): void {
  mode.value = mode.value === "login" ? "register" : "login";
  confirmPassword.value = "";
  auth.error = null;
  fieldError.value = null;
}

async function submit(): Promise<void> {
  fieldError.value = null;

  if (mode.value === "login") {
    const parsed = z
      .object({
        email: z.email("Enter a valid email address."),
        password: z.string().min(1, "Enter your password."),
      })
      .safeParse({ email: email.value.trim(), password: password.value });

    if (!parsed.success) {
      fieldError.value =
        parsed.error.issues[0]?.message ?? "Check your details.";
      return;
    }

    if (await auth.login(parsed.data)) await router.replace("/");
    return;
  }

  const parsed = z
    .object({
      email: z.email("Enter a valid email address."),
      password: z.string().min(8, "Password must be at least 8 characters."),
      confirmPassword: z.string().min(1, "Confirm your password."),
    })
    .refine((value) => value.confirmPassword === value.password, {
      error: "Passwords do not match.",
      path: ["confirmPassword"],
    })
    .safeParse({
      email: email.value.trim(),
      password: password.value,
      confirmPassword: confirmPassword.value,
    });

  if (!parsed.success) {
    fieldError.value = parsed.error.issues[0]?.message ?? "Check your details.";
    return;
  }

  if (await auth.register(parsed.data)) await router.replace("/");
}
</script>

<template>
  <main class="grid min-h-screen place-items-center bg-page-bg px-4 py-10">
    <section class="w-full max-w-md" aria-labelledby="auth-heading">
      <div class="mb-7 text-center">
        <div
          class="mx-auto grid size-9 place-items-center rounded-md bg-primary text-sm font-semibold text-white"
          aria-hidden="true"
        >
          S
        </div>
        <h1 id="auth-heading" class="mt-4 text-2xl font-semibold">
          {{ heading }}
        </h1>
        <p class="mt-1 text-sm text-on-surface-variant">
          Access the production order workspace.
        </p>
      </div>

      <form
        class="rounded-lg border border-outline bg-surface p-5 sm:p-6"
        @submit.prevent="submit"
      >
        <div class="space-y-4">
          <label class="block text-sm font-medium">
            Email
            <Input
              v-model="email"
              class="mt-2"
              type="email"
              autocomplete="email"
              placeholder="you@example.com"
            />
          </label>
          <label class="block text-sm font-medium">
            Password
            <Input
              v-model="password"
              class="mt-2"
              type="password"
              :autocomplete="
                mode === 'login' ? 'current-password' : 'new-password'
              "
              :placeholder="
                mode === 'login' ? 'Your password' : 'At least 8 characters'
              "
            />
          </label>
          <label v-if="mode === 'register'" class="block text-sm font-medium">
            Confirm password
            <Input
              v-model="confirmPassword"
              class="mt-2"
              type="password"
              autocomplete="new-password"
              placeholder="Repeat your password"
            />
          </label>
        </div>

        <p
          v-if="fieldError || auth.error"
          class="mt-4 text-sm text-error"
          role="alert"
        >
          {{ fieldError ?? auth.error?.message }}
        </p>

        <Button class="mt-5 w-full" :disabled="auth.isSubmitting" type="submit">
          {{ auth.isSubmitting ? "Please wait..." : heading }}
        </Button>

        <button
          type="button"
          class="mt-4 w-full text-sm font-medium text-primary"
          @click="switchMode"
        >
          {{ mode === "login" ? "Create account" : "Back to sign in" }}
        </button>
      </form>
    </section>
  </main>
</template>
