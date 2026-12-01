# CASA checkout and admin setup

The storefront uses static HTML, CSS, and JavaScript. Customer orders are stored in Supabase; the browser never receives the Supabase service-role key. Until the setup below is completed, checkout and admin sign-in deliberately report that Supabase is not configured.

## 1. Create the Supabase project and database

1. Create a Supabase project in your own account and keep its database password private.
2. In the project SQL Editor, open `supabase/schema.sql`, paste its contents, and run them. This creates the order tables, admin-only row-level security rules, and the server-side order function that verifies sizes and calculates prices.
3. In Authentication settings, enable email/password sign-in. Create your own admin user in **Authentication → Users**. Do not enable public sign-up.
4. In the SQL Editor, promote only that account to admin. Replace the example email with the exact email you created:

   ```sql
   update auth.users
   set raw_app_meta_data =
     coalesce(raw_app_meta_data, '{}'::jsonb) || '{"role":"admin"}'::jsonb
   where email = 'your-admin-email@example.com';
   ```

   The dashboard checks the trusted `app_metadata` claim; changing ordinary user metadata cannot grant admin access. Sign out and back in after changing the role.

## 2. Configure the public browser settings

In Supabase **Project Settings → API**, copy the project URL and the public **anon/publishable** key into `supabase-config.js`:

```js
window.CASA_SUPABASE_CONFIG = {
  url: 'https://YOUR_PROJECT_REF.supabase.co',
  anonKey: 'YOUR_PUBLIC_ANON_KEY'
};
```

The anon/publishable key is intended for browser use; table row-level security protects order data. Never put the service-role key, database password, or another secret in this file.

## 3. Deploy the COD order function

Install the Supabase CLI using its official Windows installation instructions. From the project root, link this folder to your Supabase project and deploy the function:

```powershell
supabase login
supabase link --project-ref YOUR_PROJECT_REF
supabase functions deploy create-order
```

In the Supabase dashboard, open **Edge Functions → Secrets** and configure:

- `SUPABASE_SERVICE_ROLE_KEY`: the project service-role key. Keep it only in the function's server-side secrets; never paste it into project files or chat.
- `ALLOWED_ORIGINS`: comma-separated, exact website origins, for example `http://127.0.0.1:5500,http://localhost:5500`. Add your production HTTPS origin when the site is deployed. Do not include a page path or trailing slash.

`SUPABASE_URL` is supplied automatically to hosted Supabase Edge Functions. Deploy again after changing the function code.

## 4. Run and test locally

1. Open `C:\new try` in VS Code and start the Live Server extension from `index.html`. Use the exact origin shown in the browser address bar; add it to `ALLOWED_ORIGINS` if it differs from the examples.
2. Add a hoodie, pants, or Full Set to the cart, choose the sizes, adjust quantities, and enter the delivery details. Place the COD order. The success message is shown only after Supabase returns a saved order number.
3. Visit `http://127.0.0.1:5500/admin/` (replace the host/port with the Live Server origin) and sign in with the promoted admin account.
4. Confirm the submitted order, customer details, sizes, total, initial `New` / `Unpaid` statuses, and COD amount. Update delivery and payment statuses separately.

There is no checkout or database persistence while Supabase setup is incomplete. Do not enter real customer information until you have reviewed your Supabase project access and data-retention practices. A placed order is a real database record; the admin interface does not create demo orders.
