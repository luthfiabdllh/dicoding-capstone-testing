@staff
Feature: Staff Management Hierarchy and Form Validations
  Owners manage Admin accounts and Admins manage Cashier accounts,
  with strict validation on creation, password reset, and PIN reset forms.

  @p0
  Scenario: Owner opens staff management and sees Admin scope with existing accounts
    When the logged-in owner opens the staff management page
    Then the staff management page loads without errors
    And the owner sees the "Admin" staff management scope with at least one account

  @p1 @staff-validation
  Scenario: Owner create-Admin modal validates required fields
    When the logged-in owner opens the staff management page
    And the owner opens the create "Admin" modal and submits empty form
    Then the owner sees staff validation message "Nama wajib diisi."
    And the owner sees staff validation message "Masukkan email yang valid."
    And the owner sees staff validation message "Password minimal 8 karakter."
    And the owner sees staff validation message "PIN harus 4 digit angka."

  @p1 @staff-validation
  Scenario: Owner reset password and reset PIN modals reject invalid values
    When the logged-in owner opens the staff management page
    And the owner opens the first staff "Password" modal and submits "short"
    Then the owner sees staff validation message "Password minimal 8 karakter."
    When the logged-in owner opens the staff management page
    And the owner opens the first staff "PIN" modal and submits "12"
    Then the owner sees staff validation message "PIN harus 4 digit angka."

  @p0 @rbac
  Scenario: Admin opens staff management and sees Cashier scope with existing accounts
    When the logged-in admin opens the staff management page
    Then the admin sees the staff management page loaded without errors
    And the admin sees the "Kasir" staff management scope with at least one account

  @p1 @staff-validation
  Scenario: Admin create-Cashier modal validates required fields
    When the logged-in admin opens the staff management page
    And the admin opens the create "Kasir" modal and submits empty form
    Then the admin sees staff validation message "Nama wajib diisi."
    And the admin sees staff validation message "Masukkan email yang valid."
    And the admin sees staff validation message "Password minimal 8 karakter."
    And the admin sees staff validation message "PIN harus 4 digit angka."
