import type { IUser } from '../../../types/IUser';
import type { Rol } from '../../../types/Rol';

document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('registro-form') as HTMLFormElement;

    if (!form) {
        console.error("Form element not found");
        return;
    }

    form.addEventListener('submit', (e: Event) => {
        e.preventDefault();

        const emailInput = document.getElementById('email') as HTMLInputElement;
        const passwordInput = document.getElementById('password') as HTMLInputElement;
        const rolInput = document.getElementById('rol') as HTMLSelectElement;

        const emailNormalizado = emailInput.value.trim().toLowerCase();
        const passwordNormalizado = passwordInput.value.trim();

        // 1. Validar campos vacíos
        if (!emailNormalizado || !passwordNormalizado) {
            alert("Por favor completa todos los campos.");
            return;
        }

        // 2. Validar que la contraseña tenga al menos 8 caracteres
        if (passwordNormalizado.length < 8) {
            alert("La contraseña debe tener al menos 8 caracteres.");
            return;
        }

        // Leer usuarios guardados
        const usuariosGuardados: IUser[] = JSON.parse(localStorage.getItem('users') || '[]');

        // 3. Validar duplicados
        if (usuariosGuardados.some(u => u.email.toLowerCase() === emailNormalizado)) {
            alert("Este correo ya está registrado.");
            return;
        }

        // Crear nuevo usuario
        const nuevoUsuario: IUser = {
            id: crypto.randomUUID(),
            email: emailNormalizado,
            password: passwordNormalizado,
            rol: rolInput.value as Rol
        };

        // Guardar en localStorage
        usuariosGuardados.push(nuevoUsuario);
        localStorage.setItem('users', JSON.stringify(usuariosGuardados));

        alert("¡Usuario registrado con éxito!");
        window.location.href = '../login/login.html';
    });
});