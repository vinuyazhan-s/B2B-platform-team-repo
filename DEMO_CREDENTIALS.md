# Demo Login Credentials

Use these accounts locally to test the full application.

| Role   | Name / Login       | Email                     | Password      |
| ------ | ------------------ | ------------------------- | ------------- |
| Admin  | Demo Admin         | `admin@demo.local`        | `Admin@1234`  |
| Buyer  | Demo Buyer         | `buyer@demo.local`        | `Buyer@1234`  |
| Buyer  | Sample Buyer One   | `samplebuyer1@demo.local` | `Buyer@1234`  |
| Buyer  | Sample Buyer Two   | `samplebuyer2@demo.local` | `Buyer@1234`  |
| Buyer  | Sample Buyer Three | `samplebuyer3@demo.local` | `Buyer@1234`  |
| Buyer  | Sample Buyer Four  | `samplebuyer4@demo.local` | `Buyer@1234`  |
| Seller | Arun Electronics   | `electronics@demo.local`  | `Seller@1234` |
| Seller | Nova Fashion       | `fashion@demo.local`      | `Seller@1234` |
| Seller | GreenHome Supplies | `home@demo.local`         | `Seller@1234` |
| Seller | ProOffice Mart     | `office@demo.local`       | `Seller@1234` |

## Test flow

1. Run `npm run seed-demo` from `backend` once.
2. Login as `buyer@demo.local` to browse and add products from multiple sellers.
3. Open the cart and checkout with an address and mobile number.
4. Checkout creates a separate pending order for each seller.
5. Login as the matching seller account to approve that seller's order.
6. Login as the buyer again to view `Approved` or `Pending` status.
7. Login as `admin@demo.local` to manage users and sellers.

These credentials are for local demonstration only. Change them before deploying to a public environment.

## Login form demo autofill

The standard **Login** page opens with the demo buyer email and password already filled. Use **Demo Buyer** or **Demo Seller** to switch the fields. Both email and password fields remain editable, so accounts created through registration or changed passwords can be entered normally.
