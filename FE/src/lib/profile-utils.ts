/**
 * Utility functions for working with user profiles and display names
 */

/**
 * Get initials from an email address or name
 *
 * @param emailOrName The email address or name to get initials from
 * @returns A string of 1-2 uppercase letters representing the initials
 */
export function getInitials(emailOrName: string): string {
  // If it looks like an email
  if (emailOrName.includes("@")) {
    const parts = emailOrName.split("@")[0].split(".");
    if (parts.length >= 2) {
      return (parts[0][0] + parts[1][0]).toUpperCase();
    }
    return emailOrName.substring(0, 2).toUpperCase();
  }

  // Otherwise, assume it's a name
  const nameParts = emailOrName.trim().split(/\s+/);
  if (nameParts.length > 1) {
    return (nameParts[0][0] + nameParts[nameParts.length - 1][0]).toUpperCase();
  }

  return emailOrName.substring(0, 2).toUpperCase();
}

/**
 * Get a consistent color class based on a string (email or name)
 *
 * @param value The string to base the color on
 * @returns A Tailwind CSS color class (e.g. 'bg-blue-500')
 */
export function getColorClass(value: string): string {
  const colors = [
    "bg-blue-500",
    "bg-green-500",
    "bg-purple-500",
    "bg-red-500",
    "bg-yellow-500",
    "bg-pink-500",
    "bg-indigo-500",
  ];

  // Simple hash function to get a number from string
  let hash = 0;
  for (let i = 0; i < value.length; i++) {
    hash = value.charCodeAt(i) + ((hash << 5) - hash);
  }

  // Use the hash to pick a color
  const index = Math.abs(hash) % colors.length;
  return colors[index];
}
