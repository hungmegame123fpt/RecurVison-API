// Google OAuth configuration and utilities
declare global {
  interface Window {
    google: {
      accounts: {
        id: {
          initialize: (config: GoogleInitConfig) => void;
          prompt: (callback?: (notification: any) => void) => void;
          renderButton: (
            parent: HTMLElement,
            options: GoogleButtonConfig
          ) => void;
          disableAutoSelect: () => void;
          storeCredential: (credential: any, callback?: () => void) => void;
          cancel: () => void;
          onGoogleLibraryLoad: () => void;
        };
      };
    };
  }
}

export interface GoogleInitConfig {
  client_id: string;
  callback: (response: GoogleCredentialResponse) => void;
  auto_select?: boolean;
  cancel_on_tap_outside?: boolean;
  context?: "signin" | "signup" | "use";
}

export interface GoogleButtonConfig {
  type?: "standard" | "icon";
  theme?: "outline" | "filled_blue" | "filled_black";
  size?: "large" | "medium" | "small";
  text?: "signin_with" | "signup_with" | "continue_with" | "signin";
  shape?: "rectangular" | "pill" | "circle" | "square";
  logo_alignment?: "left" | "center";
  width?: number;
  locale?: string;
}

export interface GoogleCredentialResponse {
  credential: string;
  select_by?: string;
  clientId?: string;
}

export interface GoogleUser {
  id: string;
  email: string;
  name: string;
  picture: string;
  given_name: string;
  family_name: string;
  email_verified: boolean;
}

// Environment variables
export const GOOGLE_CLIENT_ID = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID || "";

// Google OAuth class for managing authentication
export class GoogleAuth {
  private static instance: GoogleAuth;
  private isInitialized = false;
  private onCredentialCallback?: (response: GoogleCredentialResponse) => void;

  private constructor() {}

  static getInstance(): GoogleAuth {
    if (!GoogleAuth.instance) {
      GoogleAuth.instance = new GoogleAuth();
    }
    return GoogleAuth.instance;
  }

  // Initialize Google OAuth
  async initialize(
    callback: (response: GoogleCredentialResponse) => void
  ): Promise<void> {
    if (this.isInitialized) {
      this.onCredentialCallback = callback;
      return;
    }

    return new Promise((resolve, reject) => {
      if (!GOOGLE_CLIENT_ID) {
        reject(
          new Error(
            "Google Client ID not found. Please set NEXT_PUBLIC_GOOGLE_CLIENT_ID in your environment variables."
          )
        );
        return;
      }

      // Load Google Identity Services script
      if (!document.getElementById("google-identity-script")) {
        const script = document.createElement("script");
        script.id = "google-identity-script";
        script.src = "https://accounts.google.com/gsi/client";
        script.async = true;
        script.defer = true;

        script.onload = () => {
          if (window.google) {
            this.setupGoogleAuth(callback);
            this.isInitialized = true;
            resolve();
          } else {
            reject(new Error("Failed to load Google Identity Services"));
          }
        };

        script.onerror = () => {
          reject(new Error("Failed to load Google Identity Services script"));
        };

        document.head.appendChild(script);
      } else if (window.google) {
        this.setupGoogleAuth(callback);
        this.isInitialized = true;
        resolve();
      }
    });
  }

  private setupGoogleAuth(
    callback: (response: GoogleCredentialResponse) => void
  ): void {
    this.onCredentialCallback = callback;

    window.google.accounts.id.initialize({
      client_id: GOOGLE_CLIENT_ID,
      callback: this.handleCredentialResponse.bind(this),
      auto_select: false,
      cancel_on_tap_outside: true,
    });
  }

  private handleCredentialResponse(response: GoogleCredentialResponse): void {
    if (this.onCredentialCallback) {
      this.onCredentialCallback(response);
    }
  }

  // Render Google Sign-in button
  renderButton(elementId: string, options: GoogleButtonConfig = {}): void {
    const element = document.getElementById(elementId);
    if (!element) {
      console.error(`Element with ID '${elementId}' not found`);
      return;
    }

    const defaultOptions: GoogleButtonConfig = {
      type: "standard",
      theme: "outline",
      size: "large",
      text: "signin_with",
      shape: "rectangular",
      logo_alignment: "left",
      width: 250,
    };

    window.google.accounts.id.renderButton(element, {
      ...defaultOptions,
      ...options,
    });
  }

  // Prompt for sign-in
  prompt(): void {
    if (window.google) {
      window.google.accounts.id.prompt();
    }
  }

  // Parse JWT token to get user info
  parseJwt(token: string): GoogleUser | null {
    try {
      const base64Url = token.split(".")[1];
      const base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");
      const jsonPayload = decodeURIComponent(
        atob(base64)
          .split("")
          .map((c) => "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2))
          .join("")
      );

      return JSON.parse(jsonPayload) as GoogleUser;
    } catch (error) {
      console.error("Failed to parse JWT token:", error);
      return null;
    }
  }

  // Sign out
  signOut(): void {
    if (window.google) {
      window.google.accounts.id.disableAutoSelect();
    }
  }
}

// Export singleton instance
export const googleAuth = GoogleAuth.getInstance();

// React hook for Google OAuth
export const useGoogleAuth = () => {
  const initializeGoogleAuth = async (
    callback: (response: GoogleCredentialResponse) => void
  ) => {
    try {
      await googleAuth.initialize(callback);
      return true;
    } catch (error) {
      console.error("Failed to initialize Google Auth:", error);
      return false;
    }
  };

  const renderGoogleButton = (
    elementId: string,
    options?: GoogleButtonConfig
  ) => {
    googleAuth.renderButton(elementId, options);
  };

  const parseGoogleUser = (token: string): GoogleUser | null => {
    return googleAuth.parseJwt(token);
  };

  const signOut = () => {
    googleAuth.signOut();
  };

  return {
    initializeGoogleAuth,
    renderGoogleButton,
    parseGoogleUser,
    signOut,
  };
};
