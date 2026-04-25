import { type IUser } from "../../../types/IUser";
import '../../../style.css';
import './login.css';

document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('login-form') as HTMLFormElement;

    if (!form) {
        console.error("Form element not found");
        return;
    }

    form.addEventListener('submit', (e: Event) => {
        e.preventDefault();

        const emailInput = document.getElementById('email') as HTMLInputElement;
        const passwordInput = document.getElementById('password') as HTMLInputElement;

        const emailLogin = emailInput.value.trim().toLowerCase();
        const passwordLogin = passwordInput.value.trim();

        // 1. Validar campos vacíos
        if (!emailLogin || !passwordLogin) {
            alert("Por favor, completa todos los campos.");
            return;
        }

        // 2. Obtener usuarios del localStorage
        const usuarios: IUser[] = JSON.parse(localStorage.getItem('users') || '[]');
        
        // 3. Buscar usuario con email y contraseña correctos
        const usuarioEncontrado = usuarios.find(u => 
            u.email.toLowerCase() === emailLogin && u.password === passwordLogin
        );

        if (!usuarioEncontrado) {
            alert("Usuario o contraseña incorrectos.");
            return;
        }

        // 4. Guardar sesión del usuario
        localStorage.setItem('userData', JSON.stringify(usuarioEncontrado));
        alert("¡Inicio de sesión exitoso!");

        // 5. Redirigir según rol
        const base = window.location.origin;

        if (usuarioEncontrado.rol === 'admin') {
            window.location.href = `${base}/src/pages/admin/home/admin.html`;
        } else {
            window.location.href = `${base}/src/pages/client/home/client.html`;
        }
    });
});