export class ValidationService {
  static validateSiteName(siteName: string): string | null {
    if (!siteName || siteName.trim().length === 0) {
      return 'Site name is required';
    }
    if (siteName.length > 100) {
      return 'Site name must be less than 100 characters';
    }
    return null;
  }

  static validateUsername(username: string): string | null {
    if (!username || username.trim().length === 0) {
      return 'Username is required';
    }
    if (username.length > 100) {
      return 'Username must be less than 100 characters';
    }
    return null;
  }

  static validatePassword(password: string): string | null {
    if (!password || password.length === 0) {
      return 'Password is required';
    }
    if (password.length > 500) {
      return 'Password is too long';
    }
    return null;
  }

  static validateCategory(category: string): string | null {
    const validCategories = ['Social', 'Email', 'Banking', 'Work', 'Shopping', 'Other'];
    if (!validCategories.includes(category)) {
      return 'Invalid category';
    }
    return null;
  }

  static validateNotes(notes: string | undefined): string | null {
    if (notes && notes.length > 1000) {
      return 'Notes must be less than 1000 characters';
    }
    return null;
  }

  static validatePasswordRecord(data: {
    siteName: string;
    username: string;
    password: string;
    category: string;
    notes?: string;
  }): Record<string, string> {
    const errors: Record<string, string> = {};

    const siteNameError = this.validateSiteName(data.siteName);
    if (siteNameError) errors.siteName = siteNameError;

    const usernameError = this.validateUsername(data.username);
    if (usernameError) errors.username = usernameError;

    const passwordError = this.validatePassword(data.password);
    if (passwordError) errors.password = passwordError;

    const categoryError = this.validateCategory(data.category);
    if (categoryError) errors.category = categoryError;

    const notesError = this.validateNotes(data.notes);
    if (notesError) errors.notes = notesError;

    return errors;
  }
}
