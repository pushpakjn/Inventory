export function isLoggedIn() {
    return document.cookie.includes("jwt=");
}

export function getUserRole() {
    const cookie = document.cookie
        .split("; ")
        .find(row => row.startsWith("jwt="));

    if (!cookie) return null;

    const token = cookie.split("=")[1];
    const payload = JSON.parse(atob(token.split(".")[1]));

    return payload.role;
}
