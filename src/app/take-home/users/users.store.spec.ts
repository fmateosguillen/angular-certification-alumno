import { TestBed } from "@angular/core/testing";
import { beforeEach, describe, expect, it } from "vitest";
import type { UserDraft } from "./user.model";
import { UsersStore } from "./users.store";

describe("UsersStore", () => {
  let store: UsersStore;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    store = TestBed.inject(UsersStore);
  });

  it("expone los usuarios iniciales", () => {
    expect(store.users()).toHaveLength(3);
  });

  it("detecta un correo existente aunque cambien mayúsculas y espacios exteriores", () => {
    const existingUser = store.users()[0]!;

    expect(store.hasEmail(`  ${existingUser.email.toUpperCase()}  `)).toBe(
      true,
    );
  });

  it("no considera duplicado el correo del usuario excluido", () => {
    const existingUser = store.users()[0]!;

    expect(store.hasEmail(existingUser.email, existingUser.id)).toBe(false);
  });

  it("devuelve false si el correo no está registrado", () => {
    expect(store.hasEmail("nuevo@example.com")).toBe(false);
  });

  it("añade un usuario y genera un ID nuevo", () => {
    const draft: UserDraft = {
      name: "Lucía Martín",
      email: "lucia.martin@example.com",
      role: "Editor",
    };
    const previousUsers = store.users();

    const createdUser = store.addUser(draft);

    // Comprueba que el usuario devuelto conserva los datos del borrador y recibe el siguiente ID disponible.
    expect(createdUser).toEqual({ ...draft, id: 4 });
    // Comprueba que la lista contiene los usuarios anteriores y añade al final el usuario creado
    expect(store.users()).toEqual([...previousUsers, createdUser]);
    // Comprueba que el store creó un array nuevo en vez de modificar el array anterior
    expect(store.users()).not.toBe(previousUsers);
    // Comprueba que el signal computado refleja que ahora hay cuatro usuarios
    expect(store.total()).toBe(4);
    // Comprueba que addUser no modificó el borrador recibido
    expect(draft).toEqual({
      name: "Lucía Martín",
      email: "lucia.martin@example.com",
      role: "Editor",
    });
  });

  it("actualiza un usuario existente conservando su ID", () => {
    const originalUser = store.users()[0]!;
    const draft: UserDraft = {
      name: "Rafa Actualizado",
      email: "rafa.actualizado@example.com",
      role: "Viewer",
    };

    const updated = store.updateUser(originalUser.id, draft);
    const updatedUser = store
      .users()
      .find((user) => user.id === originalUser.id);

    // Comprueba que updateUser informa que encontró y actualizó al usuario.
    expect(updated).toBe(true);
    // Comprueba que los datos se actualizaron y que el ID original se conservó.
    expect(updatedUser).toEqual({ ...draft, id: originalUser.id });
    // Comprueba que la edición creó un objeto nuevo para el usuario actualizado.
    expect(updatedUser).not.toBe(originalUser);
    // Comprueba que el objeto original no fue modificado.
    expect(originalUser.name).toBe("Rafa Núñez");
    // Comprueba que editar no añadió ni eliminó usuarios.
    expect(store.total()).toBe(3);
  });

  it("devuelve false al editar un ID inexistente sin cambiar la lista", () => {
    const previousUsers = store.users();

    expect(
      store.updateUser(999, {
        name: "No existe",
        email: "no-existe@example.com",
        role: "Viewer",
      }),
    ).toBe(false);
    expect(store.users()).toBe(previousUsers);
  });

  it("elimina el usuario indicado", () => {
    const userToRemove = store.users()[1]!;

    const removed = store.removeUser(userToRemove.id);

    // Comprueba que removeUser informa que encontró y eliminó al usuario.
    expect(removed).toBe(true);
    // Comprueba que la lista tiene un usuario menos.
    expect(store.users()).toHaveLength(2);
    // Comprueba que el usuario seleccionado ya no aparece en la lista.
    expect(store.users().some((user) => user.id === userToRemove.id)).toBe(
      false,
    );
    // Comprueba que el total computado se actualizó después de eliminar.
    expect(store.total()).toBe(2);
  });

  it("devuelve false al eliminar un ID inexistente sin cambiar la lista", () => {
    const previousUsers = store.users();

    expect(store.removeUser(999)).toBe(false);
    expect(store.users()).toBe(previousUsers);
  });
});
