CREATE TYPE public.app_role AS ENUM ('admin');

CREATE TABLE public.user_roles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role public.app_role NOT NULL,
  UNIQUE (user_id, role)
);
GRANT SELECT ON public.user_roles TO authenticated;
GRANT ALL ON public.user_roles TO service_role;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can read their own roles" ON public.user_roles FOR SELECT TO authenticated USING (user_id = auth.uid());

CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role public.app_role)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = _user_id AND role = _role)
$$;
REVOKE EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) TO authenticated, service_role;

CREATE TABLE public.admin_emails (email text PRIMARY KEY);
GRANT ALL ON public.admin_emails TO service_role;
ALTER TABLE public.admin_emails ENABLE ROW LEVEL SECURITY;
INSERT INTO public.admin_emails (email) VALUES ('dbgoods182@gmail.com');

CREATE OR REPLACE FUNCTION public.grant_listed_admin()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  BEGIN
    IF NEW.email_confirmed_at IS NOT NULL AND EXISTS (SELECT 1 FROM public.admin_emails WHERE lower(email) = lower(NEW.email)) THEN
      INSERT INTO public.user_roles (user_id, role) VALUES (NEW.id, 'admin') ON CONFLICT DO NOTHING;
    END IF;
  EXCEPTION WHEN OTHERS THEN
    NULL;
  END;
  RETURN NEW;
END;
$$;
REVOKE EXECUTE ON FUNCTION public.grant_listed_admin() FROM public, anon, authenticated;
CREATE TRIGGER grant_listed_admin_on_confirm AFTER INSERT OR UPDATE OF email_confirmed_at ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.grant_listed_admin();

CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN NEW.updated_at = now(); RETURN NEW; END;
$$;

CREATE TABLE public.site_settings (
  key text PRIMARY KEY,
  value jsonb NOT NULL DEFAULT '{}'::jsonb,
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE public.page_content (
  page text PRIMARY KEY,
  content jsonb NOT NULL DEFAULT '{}'::jsonb,
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE public.products (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE,
  name text NOT NULL,
  description text NOT NULL DEFAULT '',
  category text NOT NULL DEFAULT 'patches' CHECK (category IN ('patches','apparel','womens-jackets','mens-jackets')),
  styles text[] NOT NULL DEFAULT '{}',
  image jsonb,
  gallery jsonb NOT NULL DEFAULT '[]'::jsonb,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX products_sort_idx ON public.products (sort_order);
CREATE TABLE public.portfolio_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  category text NOT NULL DEFAULT '',
  image jsonb NOT NULL,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX portfolio_items_sort_idx ON public.portfolio_items (sort_order);
CREATE TABLE public.reviews (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  quote text NOT NULL,
  rating integer NOT NULL DEFAULT 5 CHECK (rating BETWEEN 1 AND 5),
  photo_url text,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX reviews_sort_idx ON public.reviews (sort_order);

GRANT SELECT ON public.site_settings, public.page_content, public.products, public.portfolio_items, public.reviews TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.site_settings, public.page_content, public.products, public.portfolio_items, public.reviews TO authenticated;
GRANT ALL ON public.site_settings, public.page_content, public.products, public.portfolio_items, public.reviews TO service_role;

ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.page_content ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.portfolio_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reviews ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can read site settings" ON public.site_settings FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Admins can add site settings" ON public.site_settings FOR INSERT TO authenticated WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins can change site settings" ON public.site_settings FOR UPDATE TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins can remove site settings" ON public.site_settings FOR DELETE TO authenticated USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Anyone can read page content" ON public.page_content FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Admins can add page content" ON public.page_content FOR INSERT TO authenticated WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins can change page content" ON public.page_content FOR UPDATE TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins can remove page content" ON public.page_content FOR DELETE TO authenticated USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Anyone can read products" ON public.products FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Admins can add products" ON public.products FOR INSERT TO authenticated WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins can change products" ON public.products FOR UPDATE TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins can remove products" ON public.products FOR DELETE TO authenticated USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Anyone can read portfolio items" ON public.portfolio_items FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Admins can add portfolio items" ON public.portfolio_items FOR INSERT TO authenticated WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins can change portfolio items" ON public.portfolio_items FOR UPDATE TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins can remove portfolio items" ON public.portfolio_items FOR DELETE TO authenticated USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Anyone can read reviews" ON public.reviews FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Admins can add reviews" ON public.reviews FOR INSERT TO authenticated WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins can change reviews" ON public.reviews FOR UPDATE TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins can remove reviews" ON public.reviews FOR DELETE TO authenticated USING (public.has_role(auth.uid(), 'admin'));

CREATE TRIGGER update_site_settings_updated_at BEFORE UPDATE ON public.site_settings FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_page_content_updated_at BEFORE UPDATE ON public.page_content FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_products_updated_at BEFORE UPDATE ON public.products FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_portfolio_items_updated_at BEFORE UPDATE ON public.portfolio_items FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_reviews_updated_at BEFORE UPDATE ON public.reviews FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE POLICY "Admins can view site media" ON storage.objects FOR SELECT TO authenticated USING (bucket_id = 'site-media' AND public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins can upload site media" ON storage.objects FOR INSERT TO authenticated WITH CHECK (bucket_id = 'site-media' AND public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins can change site media" ON storage.objects FOR UPDATE TO authenticated USING (bucket_id = 'site-media' AND public.has_role(auth.uid(), 'admin')) WITH CHECK (bucket_id = 'site-media' AND public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins can remove site media" ON storage.objects FOR DELETE TO authenticated USING (bucket_id = 'site-media' AND public.has_role(auth.uid(), 'admin'));

INSERT INTO public.products (slug,name,description,category,styles,image,gallery,sort_order) VALUES
('embroidered-patches','Embroidery','Thick threads are stitched onto a fabric backing, typically twill, to give these patches their raised texture.','patches','{}','{"src":"/images/catalog/embroidery.webp","alt":"Round embroidered mountain landscape patch with a striped sunset","width":504,"height":571}'::jsonb,'[{"src":"/images/catalog/embroidered-patches-detail.webp","alt":"Burgundy and gold embroidered lettering patch","width":1334,"height":1335},{"src":"/images/catalog/hasho/embroidered-patches.webp","alt":"Embroidered Patches","width":500,"height":500},{"src":"/images/catalog/hasho/custom-patches.webp","alt":"Custom Patches","width":500,"height":500},{"src":"/images/catalog/hasho/custom-embroidered-patches.webp","alt":"Custom Embroidered Patches","width":500,"height":500}]'::jsonb,1),
('leather-patches','Leather','Artwork is engraved into genuine or faux leather for a crisp, textured finish on hats, denim and apparel.','patches','{}','{"src":"/images/catalog/leather.webp","alt":"Engraved leather patch with cursive text against a cowhide pattern","width":504,"height":571}'::jsonb,'[{"src":"/images/catalog/leather-patches-detail.webp","alt":"Hexagonal brown leather patch with an engraved bicycle-shop design","width":1334,"height":1335},{"src":"/images/catalog/hasho/leather-patches.webp","alt":"Leather Patches","width":500,"height":500},{"src":"/images/catalog/hasho/custom-leather-patches.webp","alt":"Custom Leather Patches","width":500,"height":500}]'::jsonb,2),
('chenille-patches','Chenille Patches','Loops of thick yarn form a plush, raised surface over a felt backing. This texture is commonly used on varsity jackets.','patches','{}','{"src":"/images/catalog/pachivo-chenille.webp","alt":"Rust and cream letter P chenille patch with a raised loop pile","width":800,"height":1000}'::jsonb,'[{"src":"/images/catalog/chenille-patches-detail.webp","alt":"Colorful chenille patch with bold Big Bank lettering","width":1334,"height":1335},{"src":"/images/catalog/hasho/chenille-patches.webp","alt":"Chenille Patches","width":500,"height":500},{"src":"/images/catalog/hasho/chenille-patches-2.webp","alt":"Chenille Patches","width":500,"height":500}]'::jsonb,3),
('sublimated-patches','Sublimation','Heat transfers full-color artwork into smooth fabric, capturing photo detail and gradual color transitions.','patches','{}','{"src":"/images/catalog/sublimation.webp","alt":"Full-color mountain and lake patch on green fabric","width":504,"height":571}'::jsonb,'[{"src":"/images/catalog/sublimated-patches-detail.webp","alt":"Red shield patch with detailed volunteer firefighter artwork","width":1334,"height":1335},{"src":"/images/catalog/hasho/custom-sublimation-patches.webp","alt":"Custom Sublimation Patches","width":500,"height":500}]'::jsonb,4),
('woven-patches','Woven Patches','Fine threads form the patch and its design in the same weave. The flat surface can show small lettering and sharp lines.','patches','{}','{"src":"/images/catalog/woven-patches.webp","alt":"Stack of round black and white Victorymade Goods woven patches","width":504,"height":571}'::jsonb,'[{"src":"/images/catalog/woven-patches-detail.webp","alt":"Round black and gold woven brewing patch","width":1334,"height":1335},{"src":"/images/catalog/hasho/pvc-patches.webp","alt":"Woven Patches","width":500,"height":500},{"src":"/images/catalog/hasho/custom-woven-patches.webp","alt":"Custom Woven Patches","width":500,"height":500}]'::jsonb,5),
('pvc-patches','PVC Patches','Colored PVC is cast in a custom mold to make flexible, waterproof patches for tactical gear and outdoor apparel.','patches','{}','{"src":"/images/catalog/pvc-patches.webp","alt":"Hand holding a molded round PVC unit patch against a yellow background","width":504,"height":571}'::jsonb,'[{"src":"/images/catalog/pvc-patches-detail.webp","alt":"Molded PVC patch with an orange astronaut suit and raised lettering","width":1334,"height":1335},{"src":"/images/catalog/hasho/pvc-patches.webp","alt":"PVC Patches","width":500,"height":500},{"src":"/images/catalog/hasho/custom-pvc-patches.webp","alt":"Custom PVC Patches","width":500,"height":500}]'::jsonb,6),
('3d-puff-patches','3d Puff Patches','Embroidery stitched over foam creates a firm, raised design for caps, jackets and other garments.','patches','{}','{"src":"/images/catalog/3d-puff-patches.webp","alt":"Raised blue lettering outlined in white on gray fabric","width":504,"height":571}'::jsonb,'[{"src":"/images/catalog/3d-puff-patches-detail.webp","alt":"Raised orange and white letter patch","width":1334,"height":1335}]'::jsonb,7),
('tpu-patches','TPU Patches','Thermoplastic polyurethane makes lightweight, flexible emblems with crisp lines and raised details. They can be heat-applied or sewn on.','patches','{}','{"src":"/images/catalog/tpu-patches.webp","alt":"Round iridescent TPU emblem with black lettering","width":504,"height":571}'::jsonb,'[]'::jsonb,8),
('sequin-patches','Sequin Patches','Small reflective discs are stitched onto a fabric base to add shimmer and texture to statement pieces.','patches','{}','{"src":"/images/catalog/sequin-patches.webp","alt":"Red sequined POW lettering patch on gray fabric","width":504,"height":571}'::jsonb,'[]'::jsonb,9),
('printed-patches','Printed Patches','Use full-color artwork for patches with illustrations, gradients or fine details.','patches','{}','{"src":"/images/catalog/hasho/printed-patches.webp","alt":"Printed Patches","width":500,"height":500}'::jsonb,'[]'::jsonb,10),
('bullion-patches','Bullion Patches','Raised metallic embroidery for crests, emblems and formal uniforms.','patches','{}','{"src":"/images/catalog/hasho/bullion-patches.webp","alt":"Bullion Patches","width":500,"height":500}'::jsonb,'[]'::jsonb,11),
('hook-and-loop-patches','Hook-and-Loop Patches','Removable patches for uniforms, bags and gear with a matching loop panel.','patches','{}','{"src":"/images/catalog/hasho/velcro-patches.webp","alt":"Velcro Patches","width":500,"height":500}'::jsonb,'[{"src":"/images/catalog/hasho/custom-velcro-patches.webp","alt":"Custom Velcro Patches","width":500,"height":500}]'::jsonb,12),
('jacket-patches','Jacket Patches','Specify a chest, sleeve or back placement to size your patch for the jacket.','patches','{}','{"src":"/images/catalog/hasho/custom-jacket-patches.webp","alt":"Custom Jacket Patches","width":500,"height":500}'::jsonb,'[]'::jsonb,13),
('jackets','Custom Jackets','Choose a jacket style and specify where your logo, embroidery or patches should go.','apparel',ARRAY['Varsity and letterman jackets','Bomber jackets','Windbreakers','Biker jackets'],'{"src":"/images/catalog/hasho/varsity-jackets.webp","alt":"Varsity Jackets","width":500,"height":500}'::jsonb,'[{"src":"/images/catalog/hasho/bomber-jackets.webp","alt":"Bomber Jackets","width":500,"height":500},{"src":"/images/catalog/hasho/windbreaker-jackets.webp","alt":"Windbreaker Jackets","width":433,"height":577},{"src":"/images/catalog/hasho/custom-letterman-jackets.webp","alt":"Custom Letterman Jackets","width":500,"height":500},{"src":"/images/catalog/hasho/custom-biker-jackets.webp","alt":"Custom Biker Jackets","width":500,"height":500}]'::jsonb,14),
('polo-shirts','Custom Polo Shirts','Collared shirts for staff, clubs and events with space for a chest or sleeve mark.','apparel',ARRAY['Classic piqué','Performance knit','Long-sleeve','Contrast trim'],'{"src":"/images/catalog/polo-pique.webp","alt":"Classic Piqué Polo","width":640,"height":640}'::jsonb,'[{"src":"/images/catalog/polo-performance.webp","alt":"Performance Polo","width":640,"height":640},{"src":"/images/catalog/polo-long-sleeve.webp","alt":"Long-Sleeve Polo","width":640,"height":640},{"src":"/images/catalog/polo-tipped.webp","alt":"Contrast-Trim Polo","width":640,"height":640},{"src":"/images/catalog/hasho/custom-polo-shirts.webp","alt":"Custom Polo Shirts","width":455,"height":548}]'::jsonb,15),
('t-shirts','Custom T-Shirts','T-shirts for events, staff uniforms and merchandise. Include your preferred fit and fabric weight in the brief.','apparel',ARRAY['Classic tees','Premium tees','Soft-hand tees'],'{"src":"/images/catalog/hasho/premium-t-shirts.webp","alt":"Premium T-Shirts","width":500,"height":500}'::jsonb,'[{"src":"/images/catalog/hasho/t-shirts.webp","alt":"T-Shirts","width":500,"height":500},{"src":"/images/catalog/hasho/essential-classics-t-shirts.webp","alt":"Essential Classics T-Shirts","width":500,"height":500},{"src":"/images/catalog/hasho/enhanced-comfort-t-shirts.webp","alt":"Enhanced Comfort T-Shirts","width":500,"height":500},{"src":"/images/catalog/hasho/custom-t-shirts.webp","alt":"Custom T-shirts","width":500,"height":500}]'::jsonb,16),
('hats','Custom Hats','Choose a cap profile and plan where your embroidery or patch will sit.','apparel',ARRAY['Five-panel and six-panel caps','Trucker caps','Snapbacks','Baseball caps','Embroidered hats'],'{"src":"/images/catalog/hasho/5-panel-hat.webp","alt":"5-Panel Hat","width":500,"height":500}'::jsonb,'[{"src":"/images/catalog/hasho/6-panel-hat.webp","alt":"6-Panel Hat","width":500,"height":500},{"src":"/images/catalog/hasho/trucker-hat.webp","alt":"Trucker Hat","width":500,"height":500},{"src":"/images/catalog/hasho/snapback-hat.webp","alt":"Snapback Hat","width":500,"height":500},{"src":"/images/catalog/hasho/baseball-hat.webp","alt":"Baseball Hat","width":500,"height":500},{"src":"/images/catalog/hasho/embroidered-hats.webp","alt":"Embroidered Hats","width":500,"height":500},{"src":"/images/catalog/hasho/custom-hats.webp","alt":"Custom Hats","width":500,"height":500}]'::jsonb,17),
('womens-varsity-jacket','Women’s Varsity Jacket','Burgundy varsity jacket with cream sleeves and striped ribbing. Request a quote for sizing, custom artwork and bulk orders.','womens-jackets','{}','{"src":"/images/catalog/jackets/womens-varsity.webp","alt":"Burgundy varsity jacket with cream sleeves and striped ribbing","width":443,"height":443}'::jsonb,'[]'::jsonb,18),
('womens-bomber-jacket','Women’s Quilted Bomber','Black zip-front bomber with diamond quilting. Request a quote for sizing, custom artwork and bulk orders.','womens-jackets','{}','{"src":"/images/catalog/jackets/womens-bomber.webp","alt":"Black zip-front bomber with diamond quilting","width":443,"height":443}'::jsonb,'[]'::jsonb,19),
('womens-windbreaker-jacket','Women’s Cropped Windbreaker','Ivory cropped windbreaker with a hood and adjustable waist. Request a quote for sizing, custom artwork and bulk orders.','womens-jackets','{}','{"src":"/images/catalog/jackets/womens-windbreaker.webp","alt":"Ivory cropped windbreaker with a hood and adjustable waist","width":443,"height":443}'::jsonb,'[]'::jsonb,20),
('mens-varsity-jacket','Men’s Varsity Jacket','Forest green varsity jacket with cream sleeves and striped ribbing. Request a quote for sizing, custom artwork and bulk orders.','mens-jackets','{}','{"src":"/images/catalog/jackets/mens-varsity.webp","alt":"Forest green varsity jacket with cream sleeves and striped ribbing","width":443,"height":443}'::jsonb,'[]'::jsonb,21),
('mens-bomber-jacket','Men’s Classic Bomber','Olive zip-front bomber with a sleeve pocket. Request a quote for sizing, custom artwork and bulk orders.','mens-jackets','{}','{"src":"/images/catalog/jackets/mens-bomber.webp","alt":"Olive zip-front bomber with a sleeve pocket","width":443,"height":443}'::jsonb,'[]'::jsonb,22),
('mens-biker-jacket','Men’s Leather Biker Jacket','Black leather jacket with an asymmetric zipper and lapel collar. Request a quote for sizing, custom artwork and bulk orders.','mens-jackets','{}','{"src":"/images/catalog/jackets/mens-biker.webp","alt":"Black leather jacket with an asymmetric zipper and lapel collar","width":443,"height":443}'::jsonb,'[]'::jsonb,23),
('mens-windbreaker-jacket','Men’s Hooded Windbreaker','Navy zip-front windbreaker with a drawstring hood. Request a quote for sizing, custom artwork and bulk orders.','mens-jackets','{}','{"src":"/images/catalog/jackets/mens-windbreaker.webp","alt":"Navy zip-front windbreaker with a drawstring hood","width":443,"height":443}'::jsonb,'[]'::jsonb,24);

INSERT INTO public.site_settings (key,value) VALUES
('contact','{"email":"support@pachivo.co","phone":"+1 (929) 653-6724","whatsapp":"+1 (929) 653-6724","address":"ABC Street, 123","hours":"","facebook":"https://www.facebook.com/share/1PmgpKFEdU/?mibextid=wwXIfr","instagram":"https://www.instagram.com/pachivo.co/"}'::jsonb),
('general','{"discount":40,"minimumOrder":30,"turnaround":"7–14 day turnaround","announcements":["40% off all products","Free shipping"]}'::jsonb);

INSERT INTO public.page_content (page,content) VALUES
('home','{"heroTitle":"Custom patches.","heroAccent":"Signature jackets.","heroText":"Bring your artwork to life on embroidered patches and custom jackets for teams, brands and businesses.","trust":["30-piece minimum","7–14 day turnaround","Free shipping available"],"benefits":["Embroidery digitizing","Custom patch production","Vector artwork preparation","Support for business orders","Bulk manufacturing","Worldwide shipping"],"steps":[{"title":"Send your artwork","text":"Upload a logo, sketch or print-ready file with your quantity, size and deadline."},{"title":"Get your quote","text":"We reply with pricing and the right material and backing for your design. Ask for a digital proof if you need one."},{"title":"Approve the details","text":"Check spelling, colors, size and placement before production begins."},{"title":"Delivered to you","text":"Typical turnaround is 7–14 days, with worldwide shipping."}],"figures":[{"label":"Happy customers","value":10000,"suffix":"+"},{"label":"Custom patch types","value":13,"suffix":""},{"label":"Jacket styles","value":7,"suffix":""}],"faqs":[{"question":"How do I request a quote?","answer":"Open a listing in the catalog and select Free Quote. Include your quantity, dimensions or sizes, delivery destination, and any deadline or customization details."},{"question":"Is there a minimum order quantity?","answer":"The minimum order is 30 pieces."},{"question":"Can I use my own logo or artwork?","answer":"Yes. Attach your logo, sketch or print-ready design to the quote form. If you need embroidery digitizing or vector artwork, mention it in your request."},{"question":"Which patch type should I choose?","answer":"Embroidery adds texture, woven patches work well for small lettering, and printed patches can reproduce gradients. Tell us what the patch will go on so we can help you choose a material and backing."},{"question":"Can I request a proof or sample?","answer":"If you need a digital proof or physical sample, say so in your request. Confirm availability, timing and any sample costs when you review the quote."},{"question":"How long will my order take?","answer":"Our typical turnaround is 7–14 days. Share your deadline and destination so we can confirm the schedule with your quote."},{"question":"Do you ship internationally?","answer":"Yes. Free shipping is available. Include your country and postal code in your quote request so we can confirm shipping for your order."}],"ctaTitle":"Need custom patches for your business?","ctaText":"Get a tailored quote for your bulk or custom order.","reviewsNote":"Fictional names and reviews shown as examples."}'::jsonb),
('about','{"title":"About Pachivo","intro":"Custom patches and jackets, made for your brand.","story":"Pachivo makes custom patches and jackets for teams, brands and businesses. Send us your artwork and we turn it into embroidered, woven, PVC, leather or chenille patches, or place it on varsity jackets, bombers, windbreakers and other apparel.\n\nEvery order starts with a quote. We look at your design, quantity and deadline, suggest a material and backing that suit it, and confirm the details with you before production begins.\n\nQuality craftsmanship, reliable manufacturing and a personal approach to every order.","capabilities":[{"title":"Embroidery digitizing","text":"Your logo or sketch converted into a stitch-ready file."},{"title":"Vector artwork preparation","text":"Clean, scalable artwork prepared from your design."},{"title":"Custom patch production","text":"Embroidered, woven, PVC, leather, chenille and more."},{"title":"Bulk manufacturing","text":"Orders from 30 pieces up to large business runs."},{"title":"Support for business orders","text":"Tailored quotes for teams, brands and uniforms."},{"title":"Worldwide shipping","text":"Delivered to your door, typically in 7–14 days."}]}'::jsonb),
('contact','{"title":"Contact us","intro":"Have a design in mind? Let’s bring it to life. Send us a message or reach us directly.","formTitle":"Send us a message","formText":"We’ll reply to the email address you provide."}'::jsonb),
('policy-privacy','{"intro":"This policy explains how Pachivo handles information when you browse the site, request a quote, or contact us about an order.","sections":[{"heading":"Information you send","body":"The quote form asks for your name, email address, product and quantity. You can also give us your business name, add project details, and attach design files. If you contact us directly, we receive the details you share in that conversation. Please leave payment card numbers and other sensitive information out of quote requests and artwork."},{"heading":"How we use it","body":"We use your information to answer your request, prepare a quote, discuss your artwork and product requirements, and assist you with your order. Quote submissions and attachments are delivered to our support mailbox."},{"heading":"Service providers and external links","body":"Our hosting and email providers process the information needed to deliver the website and quote emails. If you place an order, we may share delivery information with the carrier handling it. External services such as WhatsApp and Instagram apply their own privacy policies when you use them."},{"heading":"Technical information","body":"When you open a page, the hosting provider receives technical information such as your IP address and browser headers to deliver the site. Your browser settings control cookies and local storage."},{"heading":"Records and privacy requests","body":"Email us if you want to ask what information we hold, correct your details, or request deletion. The rights available to you and any records we must keep depend on applicable law."}]}'::jsonb),
('policy-terms','{"intro":"Pachivo provides custom patches, apparel and related artwork services through individual quotes.","sections":[{"heading":"Quotes and orders","body":"Submitting the quote form starts a conversation about your project. Before accepting an order or making a payment, review the written quote for the product specifications, quantities, price, payment terms, and shipping schedule."},{"heading":"Artwork and proofs","body":"Only send artwork, logos and other materials you have permission to use for the order. If your quote includes a proof or sample, check spelling, dimensions, colors and placement before approving it. Ask about changes before production begins."},{"heading":"Samples and product images","body":"Catalog photos illustrate product types and possible finishes. Refer to your written specifications and any approved proof or sample for the details of your order."},{"heading":"Changes and order issues","body":"Contact us promptly if your requirements change or you have a concern about an order. The terms agreed for your order apply alongside any rights available under applicable law."}]}'::jsonb),
('policy-shipping','{"intro":"Pachivo offers international shipping. Include your country, postal code and delivery deadline when requesting a quote.","sections":[{"heading":"Turnaround","body":"Our typical turnaround is 7–14 days. Product type, order size, artwork approval and destination can affect the schedule. Use the dates confirmed in your written quote to plan around an event or deadline."},{"heading":"Shipping options and charges","body":"Free shipping is available. Ask us to confirm eligibility, the shipping method and any delivery charges for your destination before you approve the order. For international orders, also ask whether any import charges apply."},{"heading":"Delays and delivery problems","body":"If an order cannot ship by the agreed date, we’ll contact you about the revised timing and your options, including cancellation or refund where applicable. If a shipment is late, missing or damaged, email us with your order reference and any tracking or delivery notice you have."}]}'::jsonb),
('policy-returns','{"intro":"Pachivo makes products to order. Review the cancellation and return terms in your written quote before approving the order.","sections":[{"heading":"Changes and cancellations","body":"If you need to change or cancel an order, contact us as soon as possible. What we can change depends on the progress of artwork, sampling and production, and the terms agreed for your order."},{"heading":"Damaged or incorrect items","body":"If an item arrives damaged, defective, or different from the agreed specifications, share your order reference, a short description, and clear photos. Include photos of the shipping package if it was damaged. We’ll review the issue and explain the available next steps."},{"heading":"Returns and refunds","body":"Contact us before sending items back so we can confirm the return instructions. Repair, replacement and refund options depend on the issue, your order terms, and applicable law. This policy preserves any rights you have under that law."}]}'::jsonb);

INSERT INTO public.reviews (name,quote,rating,sort_order) VALUES
('Maya R.','The small lettering on our woven patches came out sharp. They look great on our caps.',5,1),
('Jordan L.','The chenille letters on our varsity jackets had the texture we wanted, and the colors matched our artwork.',5,2),
('Alex M.','We asked for a backing we could swap between bags. The hook-and-loop patches were exactly what we needed.',5,3);

INSERT INTO public.portfolio_items (title,category,image,sort_order) VALUES
('Embroidered academy patches','Patches','{"src":"/images/portfolio/embroidered-academy-patches.webp","alt":"Embroidered academy patches","width":360,"height":640}'::jsonb,1),
('Gold embroidery cap','Hats','{"src":"/images/portfolio/gold-embroidery-cap.webp","alt":"Gold embroidery cap","width":360,"height":640}'::jsonb,2),
('Embroidered logo cap','Hats','{"src":"/images/portfolio/embroidered-logo-cap.webp","alt":"Embroidered logo cap","width":359,"height":640}'::jsonb,3),
('Cap with woven label','Hats','{"src":"/images/portfolio/cap-with-woven-label.webp","alt":"Cap with woven label","width":360,"height":640}'::jsonb,4),
('Trucker cap with photo patch','Hats','{"src":"/images/portfolio/trucker-cap-photo-patch.webp","alt":"Trucker cap with photo patch","width":360,"height":640}'::jsonb,5),
('Mesh bucket hat','Hats','{"src":"/images/portfolio/mesh-bucket-hat.webp","alt":"Mesh bucket hat","width":640,"height":360}'::jsonb,6),
('Custom printed cap lining','Hats','{"src":"/images/portfolio/printed-cap-lining.webp","alt":"Custom printed cap lining","width":360,"height":640}'::jsonb,7),
('Flag embroidery in production','In production','{"src":"/images/portfolio/flag-embroidery-in-production.webp","alt":"Flag embroidery in production","width":360,"height":640}'::jsonb,8),
('Embroidery in production','In production','{"src":"/images/portfolio/embroidery-in-production.webp","alt":"Embroidery in production","width":361,"height":640}'::jsonb,9);