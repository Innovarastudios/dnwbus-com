Feature: QuickBooks Integration
  As a system administrator
  I want customer records and invoices automatically created in QuickBooks
  So that invoicing and payment collection can be automated

  Background:
    Given the QuickBooks integration is configured
    And I have admin access to the system

  @P0
  Scenario: Create new customer with parent details
    Given a parent "John Doe" with email "john.doe@example.com" completes registration
    When the QuickBooks customer creation process runs
    Then a new customer should be created in QuickBooks with:
      | Display Name | John Doe                    |
      | Email        | john.doe@example.com        |
      | Phone        | Parent's phone number       |
      | Billing Address | Parent's address         |
    And the customer creation should complete within 10 seconds

  @P0
  Scenario: Link customer ID to parent record
    Given a parent completes registration
    When the QuickBooks customer is successfully created
    Then the QuickBooks customer ID should be saved to the parent record
    And the parent record should have a non-null quickbooks_customer_id field
    And future invoices should reference this customer ID

  @P0
  Scenario: Check if customer exists before creating
    Given a parent "Jane Smith" with email "jane@example.com" already exists in QuickBooks
    When "Jane Smith" completes a new registration
    Then the system should search QuickBooks for email "jane@example.com"
    And the system should find the existing customer
    And the system should not create a duplicate customer
    And the existing customer ID should be linked to the parent record

  @P0
  Scenario: Generate registration fee invoice
    Given a parent completes registration with total cost $1,650
    When the invoice generation process runs
    Then invoice #1 should be created with:
      | Amount      | $100                |
      | Due Date    | July 15            |
      | Description | Registration Fee    |
    And the invoice should be sent to QuickBooks

  @P0
  Scenario: Generate monthly payment invoices
    Given a parent completes registration with total cost $1,650
    When the invoice generation process runs
    Then 10 monthly invoices should be created
    And each monthly invoice should be for $155
    # Calculation: ($1,650 - $100) ÷ 10 = $155
    And the invoices should have due dates on the 1st of each month from August to May

  @P0
  Scenario: Send invoices to QuickBooks automatically
    Given a parent completes registration
    When all 11 invoices are generated
    Then each invoice should be automatically sent to QuickBooks
    And each invoice should receive a QuickBooks invoice ID
    And the invoice IDs should be stored in the database
    And the QuickBooks sync should complete within 30 seconds