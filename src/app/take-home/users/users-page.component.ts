import {
  ChangeDetectionStrategy,
  Component,
  inject,
  signal,
} from "@angular/core";
import {
  FormField,
  FormRoot,
  email,
  form,
  maxLength,
  minLength,
  required,
  validate,
} from "@angular/forms/signals";
import type { User, UserDraft } from "./user.model";
import { UsersStore } from "./users.store";

// Se definen los valores iniciales de un borrador de usuario.
// Se usan para inicializar y restablecer el formulario.
const EMPTY_USER_DRAFT: UserDraft = {
  name: "",
  email: "",
  role: "Viewer",
};

@Component({
  selector: "app-users-page",
  templateUrl: "./users-page.component.html",
  styleUrl: "./users-page.component.scss",
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FormField, FormRoot],
})
export class UsersPageComponent {
  private readonly store = inject(UsersStore);

  readonly users = this.store.users;
  readonly total = this.store.total;

  // Borrador de la estructura de un usuario
  readonly userDraft = signal<UserDraft>({ ...EMPTY_USER_DRAFT });

  // Mensaje que recibe el usuario al realizar una acción
  readonly feedback = signal("");

  // ID del usuario a editar, si es null, no se está editando
  readonly editingUserId = signal<number | null>(null);

  // ID del usuario a eliminar, si es null, no hay eliminaciones en curso
  readonly deleteCandidateId = signal<number | null>(null);

  // Creación del formulario y de sus reglas de validación
  readonly userForm = form(
    this.userDraft,
    (path) => {
      required(path.name, { message: "Escribe el nombre." });
      minLength(path.name, 3, {
        message: "El nombre debe tener al menos 3 caracteres.",
      });
      maxLength(path.name, 50, {
        message: "El nombre no puede tener más de 50 caracteres",
      });
      required(path.email, { message: "Escribe el correo electrónico." });
      email(path.email, { message: "Escribe un correo electrónico válido." });
      validate(path.email, ({ value }) => {
        const emailValue = value();

        if (!emailValue.trim()) {
          return null;
        }

        return this.store.hasEmail(emailValue, this.editingUserId())
          ? {
              kind: "duplicateEmail",
              message: "Ya existe un usuario registrado con ese correo.",
            }
          : null;
      });
      required(path.role, { message: "Selecciona un rol." });
    },
    {
      // Al enviar, se valida el formulario, si es válido, crea o edita el usuario y reinicia
      // el formulario al terminar. Si no es válido, enfoca el primer campo con errores.
      submission: {
        action: async (field) => {
          const draft = field().value();
          const editingId = this.editingUserId();

          if (editingId === null) {
            this.store.addUser(draft);
            this.feedback.set("Usuario añadido correctamente.");
          } else {
            const updated = this.store.updateUser(editingId, draft);

            if (!updated) {
              this.feedback.set(
                "No se encontró el usuario que intentas editar.",
              );
              return;
            }

            this.feedback.set("Usuario actualizado correctamente.");
          }

          // Vuelve al modo alta (no edición de usuarios) y se reinicia el formulario
          this.editingUserId.set(null);
          field().reset({ ...EMPTY_USER_DRAFT });
        },
        // Se localiza el primer error del listado de errores (si existe) y se localiza el campo
        // que tiene el error para poner el foco sobre él.
        onInvalid: (field) =>
          field().errorSummary()[0]?.fieldTree().focusBoundControl(),
      },
    },
  );

  // Carga el usuario en el formulario, activa el modo edición y enfoca el campo de nombre.
  startEditing(user: User): void {
    this.editingUserId.set(user.id);
    this.feedback.set("");
    this.userForm().reset({
      name: user.name,
      email: user.email,
      role: user.role,
    });
    this.userForm.name().focusBoundControl();
  }

  // Cancela la edición actual y deja el formulario listo para un alta nueva.
  cancelEditing(): void {
    this.editingUserId.set(null);
    this.userForm().reset({ ...EMPTY_USER_DRAFT });
    this.feedback.set("Edición cancelada.");
  }

  // Abre la confirmación de borrado para el usuario indicado.
  requestDelete(id: number): void {
    this.deleteCandidateId.set(id);
    this.feedback.set("");
  }

  // Cierra la confirmación de borrado sin eliminar al usuario.
  cancelDelete(): void {
    this.deleteCandidateId.set(null);
  }

  // Intenta eliminar al usuario confirmado y limpia los estados relacionados.
  confirmDelete(user: User): void {
    const removed = this.store.removeUser(user.id);

    if (!removed) {
      this.feedback.set("No se encontró el usuario que intentas eliminar.");
      this.deleteCandidateId.set(null);
      return;
    }

    if (this.editingUserId() === user.id) {
      this.cancelEditing();
    }

    this.deleteCandidateId.set(null);
    this.feedback.set(`Se eliminó a ${user.name}.`);
  }
}
