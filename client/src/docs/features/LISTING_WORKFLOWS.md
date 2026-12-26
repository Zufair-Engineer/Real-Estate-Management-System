# Listing workflows

## Agent and admin listing creation

Approved agents and admins can open **Add Property** at `/properties/new`.
The form collects:

- Listing title, description, property type, and sale/rent purpose.
- Price in PKR and location (city, area, street address).
- Area size and unit, plus bedroom and bathroom counts.
- Up to 10 JPEG, PNG, or WebP photos, each no larger than 2 MB.

After a successful submission, the client opens the new property's detail
page. Validation and API errors are shown in the form and with notifications.

Agent registration is an application. A new agent cannot sign in or create a
listing until an admin approves the account. The registration form does not
allow users to create admin accounts.

## Admin agent review

Admins can open **Agent Approvals** at `/admin/agents` to view pending agent
applications. **Approve** enables the agent to sign in and list properties;
**Reject** denies the application. The page supports refreshing the queue,
loading and error states, and an empty state when there are no pending
applications.

## Listing-management boundary

The current frontend includes listing creation and agent approval, but no
dedicated screen for editing or deleting existing listings. The server API
supports owner/admin update and delete operations; the backend enforces those
permissions.

## Implementation

Main files: `../../pages/Properties/AddProperty.jsx`,
`../../pages/admin/AgentApprovals.jsx`, and
`../../services/adminService.js`.
