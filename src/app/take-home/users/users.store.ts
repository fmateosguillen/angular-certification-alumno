import { Injectable, computed, signal } from "@angular/core";
import { INITIAL_USERS } from "./users.seed";
import type { User, UserDraft } from "./user.model";

/**
 * Función que se encarga de eliminar espacios vacíos y pasar todo a minúsculas para
 * normalizar los correos introducidos por los usuarios
 *
 * @param email Correo introducido por el usuario
 * @returns El correo normalizado
 */
function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

@Injectable({ providedIn: "root" })
export class UsersStore {
  private readonly usersState = signal<User[]>([...INITIAL_USERS]);

  // Genera el próximo ID de usuario
  private nextId = Math.max(...INITIAL_USERS.map((user) => user.id), 0) + 1;

  readonly users = this.usersState.asReadonly();
  readonly total = computed(() => this.usersState().length);

  /**
   * Comprueba si el email introducido ya existe en la lista. Opcionalmente se
   * le puede pasar un ID para que a la hora de revisar (sobre todo en la edición)
   * no se tenga en cuenta ese ID.
   * @param email Correo introducido por el usuario
   * @param excludeUserId ID que se quiere ignorar
   * @returns true si hay algún usuario que ya tiene ese email y false si no lo hay
   */
  hasEmail(email: string, excludeUserId: number | null = null): boolean {
    const normalizedEmail = normalizeEmail(email);

    if (!normalizedEmail) {
      return false;
    }

    return this.usersState().some(
      (user) =>
        user.id !== excludeUserId &&
        normalizeEmail(user.email) === normalizedEmail,
    );
  }

  /**
   * Crea un usuario a partir de los datos del borrador del formulario,
   * lo agrega a la lista y devuelve el usuario creado.
   * El borrador recibido no se modifica, pero se guarda el correo normalizado
   *
   * @param draft Borrador del usuario sin ID que se rellena en el formulario
   * @returns El usuario creado con su nuevo ID
   */
  addUser(draft: UserDraft): User {
    const user: User = {
      ...draft,
      email: normalizeEmail(draft.email),
      id: this.nextId++,
    };

    this.usersState.update((users) => [...users, user]);

    return user;
  }

  /**
   * Se comprueba si el ID del usuario recibido coincide con alguno del listado,
   * en caso afirmativo, se localiza ese usuario y se copian los valores del formulario (draft)
   * en el nuevo usuario manteniendo el ID y normalizando el correo. En caso de que no exista
   * dicho ID, se devuelve false y termina el intento de edición.
   *
   * @param id ID del usuario a editar
   * @param draft Borrador del usuario sin ID que se rellena en el formulario
   * @returns true si el usuario se ha podido encontrar y editar con éxito o false si no.
   */
  updateUser(id: number, draft: UserDraft): boolean {
    const exists = this.usersState().some((user) => user.id === id);

    if (!exists) {
      return false;
    }

    this.usersState.update((users) =>
      users.map((user) =>
        user.id === id
          ? { ...draft, email: normalizeEmail(draft.email), id: user.id }
          : user,
      ),
    );

    return true;
  }

  /**
   * Revisa si el ID del usuario que queremos borrar existe en la lista de usuarios,
   * si no existe, se devuelve false y termina el intento de eliminación,
   * si existe, no se modifica el array actual de usuarios, sino que se crea uno nuevo (con el filter)
   * en el que se guardan todos los usuarios cuyos IDs no se correspondan con el del usuario
   * que queremos eliminar.
   *
   * @param id El ID del usuario que queremos eliminar
   * @returns true si se ha podido localizar y eliminar el usuario o false si no
   * se pudo.
   */
  removeUser(id: number): boolean {
    const exists = this.usersState().some((user) => user.id === id);

    if (!exists) {
      return false;
    }

    this.usersState.update((users) => users.filter((user) => user.id !== id));

    return true;
  }
}
