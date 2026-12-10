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
  /** Fallback callback if Google SDK script isn't ready yet */
  onGoogleAuth?: (mode: AuthMode) => Promise<void> | void;
  /** Callback when Google Identity Services returns a verified ID token */
  onGoogleCredential?: (idToken: string, mode: AuthMode) => Promise<void> | void;
};

declare global {
  interface Window {
    google?: {
      accounts: {
        id: {
          initialize: (config: {
            client_id: string;
            callback: (response: { credential?: string }) => void;
          }) => void;
          prompt: () => void;
          renderButton: (
            parent: HTMLElement,
            options: {
              type?: "standard" | "icon";
              theme?: "outline" | "filled_blue" | "filled_black";
              size?: "large" | "medium" | "small";
              width?: number;
            }
          ) => void;
        };
      };
    };
  }
}
