import { type IUser } from "./types/IUser";

const ejecutarGuard = () => {
    const path = window.location.pathname;
    
    // Solo actuamos si estamos en zonas privadas
    const esZonaPrivada = path.includes("/admin/") || path.includes("/client/");
    
    if (!esZonaPrivada) return;

    const session = localStorage.getItem("userData");
    const user: IUser | null = session ? JSON.parse(session) : null;

    // Si no hay sesión usamos la URL absoluta del servidor
    if (!user) {
        const loginAbsoluto = window.location.origin + "/src/pages/auth/login/login.html";
        window.location.replace(loginAbsoluto);
        return;
    }

    // Validación de roles
    if (path.includes("/admin/") && user.rol !== "admin") {
        alert("No tenés permisos de administrador.");
        const homeClienteAbsoluto = window.location.origin + "/src/pages/client/home/home.html";
        window.location.replace(homeClienteAbsoluto);
    }
};

ejecutarGuard();