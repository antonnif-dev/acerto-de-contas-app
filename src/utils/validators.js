/**
 * Valida o nome de usuário.
 * @param {string} username - O nome de usuário a ser validado.
 * @returns {boolean} - Retorna true se for válido (apenas letras e números), false caso contrário.
 */
export const validateUsername = (username) => {
  const regex = /^[a-zA-Z0-9]+$/;
  return regex.test(username);
};

/**
 * Valida a senha.
 * @param {string} password - A senha a ser validada.
 * @returns {boolean} - Retorna true se tiver no mínimo 6 caracteres, com pelo menos uma letra e um número.
 */
export const validatePassword = (password) => {
  if (password.length < 6) {
    return false;
  }
  const hasLetter = /[a-zA-Z]/.test(password);
  const hasNumber = /[0-9]/.test(password);
  return hasLetter && hasNumber;
};

/**
 * Valida o nome.
 * @param {string} name - O nome a ser validado.
 * @returns {boolean} - Retorna true se o nome não estiver vazio.
 */
export const validateName = (name) => {
  return name.trim().length > 0;
};
