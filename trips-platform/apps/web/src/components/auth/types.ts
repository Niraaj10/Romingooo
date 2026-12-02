export type AuthMode = "login" | "register";
export type AccountRole = "traveler" | "creator";

export type LoginFormValues = {
  email: string;
  password: string;
};

export type RegisterFormValues = {
  fullName: string;
  email: string;
  password: string;
  role: AccountRole;
  handle?: string;
};

export type AuthPageProps = {
  /** Initial active mode ("login" or "register") */
  initialMode?: AuthMode;
  /** Base URL for the .webp visual assets (matches RomingoooLanding) */
  assetBase?: string;
  /** Home route for the top-left brand link */
  homeHref?: string;
  /** Callback when user submits Sign In */
  onLogin?: (values: LoginFormValues) => Promise<void> | void;
  /** Callback when user submits Create Account */
  onRegister?: (values: RegisterFormValues) => Promise<void> | void;
  /** Callback when user clicks Continue with Google */
  onGoogleAuth?: (mode: AuthMode) => Promise<void> | void;
};