import { getStores } from "./stores";

export async function getPostAuthRedirectPath(): Promise<string> {
  const stores = await getStores();

  if (stores.length === 0) {
    return "/store-profile";
  }

  return "/dashboard";
}