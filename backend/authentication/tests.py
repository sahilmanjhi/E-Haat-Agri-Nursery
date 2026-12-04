from django.test import TestCase, RequestFactory
from django.contrib.auth import get_user_model
from django.contrib import admin
from django.core.exceptions import PermissionDenied
from django.db import IntegrityError
from django.http import HttpResponse, JsonResponse
from authentication.models import Role, UserProfile
from authentication.permissions import (
    assign_role,
    get_user_role,
    get_user_role_name,
    has_role,
    is_admin_user,
    role_required,
    admin_role_required,
)

User = get_user_model()


class RoleModelTests(TestCase):
    def setUp(self):
        self.creator = User.objects.create_user(username='creator', password='password123')

    def test_default_roles_exist(self):
        admin_role = Role.objects.filter(name='Admin').first()
        customer_role = Role.objects.filter(name='Customer').first()
        self.assertIsNotNone(admin_role)
        self.assertIsNotNone(customer_role)
        self.assertIn('manages products', admin_role.description.lower())
        self.assertIn('browses products', customer_role.description.lower())

    def test_create_custom_role(self):
        role = Role.objects.create(
            name='Vendor',
            description='Sells products on the platform',
            created_by=self.creator,
            updated_by=self.creator,
        )
        self.assertEqual(str(role), 'Vendor')
        self.assertEqual(role.created_by, self.creator)
        self.assertEqual(role.updated_by, self.creator)
        self.assertIsNotNone(role.created_at)
        self.assertIsNotNone(role.updated_at)

    def test_role_name_unique(self):
        with self.assertRaises(IntegrityError):
            Role.objects.create(name='Admin', description='Duplicate admin role')

    def test_role_reverse_relations(self):
        role = Role.objects.create(
            name='Manager',
            created_by=self.creator,
            updated_by=self.creator,
        )
        self.assertIn(role, self.creator.created_roles.all())
        self.assertIn(role, self.creator.updated_roles.all())


class UserRoleAssignmentTests(TestCase):
    def setUp(self):
        self.user = User.objects.create_user(username='john', password='password123')
        self.admin_user = User.objects.create_user(username='admin_user', password='password123')
        self.superuser = User.objects.create_superuser(username='superadmin', password='password123')

    def test_user_profile_auto_created_by_signal(self):
        self.assertTrue(hasattr(self.user, 'profile'))
        self.assertIsNone(self.user.profile.role)

    def test_assign_role_by_string(self):
        assign_role(self.user, 'Customer')
        self.assertEqual(get_user_role_name(self.user), 'Customer')
        self.assertTrue(has_role(self.user, 'Customer'))
        self.assertFalse(has_role(self.user, 'Admin'))
        self.assertFalse(is_admin_user(self.user))

    def test_assign_role_by_instance(self):
        admin_role = Role.objects.get(name='Admin')
        assign_role(self.admin_user, admin_role)
        self.assertEqual(get_user_role(self.admin_user), admin_role)
        self.assertTrue(has_role(self.admin_user, 'Admin'))
        self.assertTrue(is_admin_user(self.admin_user))

    def test_superuser_has_admin_privileges(self):
        self.assertTrue(has_role(self.superuser, 'Admin'))
        self.assertTrue(is_admin_user(self.superuser))


class RoleProtectionDecoratorTests(TestCase):
    def setUp(self):
        self.factory = RequestFactory()
        self.customer_user = User.objects.create_user(username='cust', password='password123')
        assign_role(self.customer_user, 'Customer')

        self.admin_user = User.objects.create_user(username='adm', password='password123')
        assign_role(self.admin_user, 'Admin')

    def test_admin_role_required_allows_admin(self):
        @admin_role_required
        def dummy_view(request):
            return HttpResponse("Success")

        request = self.factory.get('/admin-dashboard/')
        request.user = self.admin_user
        response = dummy_view(request)
        self.assertEqual(response.status_code, 200)

    def test_admin_role_required_blocks_customer(self):
        @admin_role_required
        def dummy_view(request):
            return HttpResponse("Success")

        request = self.factory.get('/admin-dashboard/')
        request.user = self.customer_user
        with self.assertRaises(PermissionDenied):
            dummy_view(request)

    def test_admin_role_required_api_json_response(self):
        @admin_role_required(return_json=True)
        def dummy_api_view(request):
            return JsonResponse({"data": "secret"})

        request = self.factory.get('/api/admin-data/')
        request.user = self.customer_user
        response = dummy_api_view(request)
        self.assertEqual(response.status_code, 403)


class AdminSiteRegistrationTests(TestCase):
    def test_role_registered_in_admin(self):
        self.assertIn(Role, admin.site._registry)


class AdminSettingsAPITests(TestCase):
    def setUp(self):
        self.admin_user = User.objects.create_user(
            username='admin_test',
            email='admin_test@itm-ehaat.in',
            password='AdminPass123',
            first_name='Site',
            last_name='Admin',
            is_staff=True,
        )
        assign_role(self.admin_user, 'Admin')

        self.customer = User.objects.create_user(
            username='cust_test',
            email='cust_test@example.com',
            password='CustPass123',
            first_name='Ravi',
            last_name='Verma',
        )
        assign_role(self.customer, 'Customer')

        from authentication.models import Category, Product, Stock, Order, OrderItem
        self.cat = Category.objects.create(name='Indoor Plants')
        self.product = Product.objects.create(
            name='Test Monstera',
            category=self.cat,
            price=499,
            reorder_level=5,
        )
        self.stock = self.product.stocks.first()
        self.stock.quantity = 10
        self.stock.save()

        self.order = Order.objects.create(
            customer=self.customer,
            order_number='EHAAT-TEST-1001',
            total_amount=998,
            status='Pending',
            shipping_address='Campus Hostels, Gwalior',
        )
        OrderItem.objects.create(
            order=self.order,
            product=self.product,
            quantity=2,
            unit_price=499,
            subtotal=998,
        )

    def _auth_headers(self, token):
        return {'HTTP_AUTHORIZATION': f'Bearer {token}'}

    def _login_admin(self):
        res = self.client.post(
            '/api/auth/admin/login/',
            data='{"email":"admin_test@itm-ehaat.in","password":"AdminPass123"}',
            content_type='application/json'
        )
        self.assertEqual(res.status_code, 200)
        return res.json()['token']

    def test_settings_endpoints_require_admin_auth(self):
        res = self.client.get('/api/admin/settings/')
        self.assertEqual(res.status_code, 401)
        res_logs = self.client.get('/api/admin/settings/activity-logs/')
        self.assertEqual(res_logs.status_code, 401)

        # Customer JWT must also be rejected
        cust_login = self.client.post(
            '/api/auth/login/',
            data='{"identifier":"cust_test@example.com","password":"CustPass123"}',
            content_type='application/json'
        )
        cust_token = cust_login.json()['token']
        res_cust = self.client.get('/api/admin/settings/', **self._auth_headers(cust_token))
        self.assertEqual(res_cust.status_code, 401)

    def test_store_settings_persist_and_log(self):
        import json
        token = self._login_admin()
        res = self.client.put(
            '/api/admin/settings/',
            data=json.dumps({
                'store_name': 'ITM Botanical Store',
                'store_email': 'hello@itm-ehaat.in',
                'low_stock_threshold': 8,
                'notify_low_stock': False,
                'section': 'General & Store Information'
            }),
            content_type='application/json',
            **self._auth_headers(token)
        )
        self.assertEqual(res.status_code, 200)
        self.assertEqual(res.json()['settings']['store_name'], 'ITM Botanical Store')

        res_get = self.client.get('/api/admin/settings/', **self._auth_headers(token))
        self.assertEqual(res_get.json()['settings']['low_stock_threshold'], 8)
        self.assertFalse(res_get.json()['settings']['notify_low_stock'])

    def test_admin_profile_and_password_change(self):
        import json
        token = self._login_admin()
        prof_res = self.client.put(
            '/api/admin/settings/profile/',
            data=json.dumps({'full_name': 'Priya Sharma', 'email': 'priya_admin@itm-ehaat.in'}),
            content_type='application/json',
            **self._auth_headers(token)
        )
        self.assertEqual(prof_res.status_code, 200)
        self.assertEqual(prof_res.json()['profile']['full_name'], 'Priya Sharma')

        pw_bad = self.client.post(
            '/api/admin/settings/change-password/',
            data=json.dumps({'current_password': 'Wrong', 'new_password': 'NewPass999', 'confirm_password': 'NewPass999'}),
            content_type='application/json',
            **self._auth_headers(token)
        )
        self.assertEqual(pw_bad.status_code, 400)

        pw_ok = self.client.post(
            '/api/admin/settings/change-password/',
            data=json.dumps({'current_password': 'AdminPass123', 'new_password': 'NewPass999', 'confirm_password': 'NewPass999'}),
            content_type='application/json',
            **self._auth_headers(token)
        )
        self.assertEqual(pw_ok.status_code, 200)
        self.admin_user.refresh_from_db()
        self.assertTrue(self.admin_user.check_password('NewPass999'))

    def test_customer_blocking_enforces_login_and_order_restriction(self):
        import json
        token = self._login_admin()

        # Block requires reason
        bad_block = self.client.post(
            f'/api/admin/settings/customers/{self.customer.id}/block/',
            data=json.dumps({'action': 'block', 'reason': ''}),
            content_type='application/json',
            **self._auth_headers(token)
        )
        self.assertEqual(bad_block.status_code, 400)

        ok_block = self.client.post(
            f'/api/admin/settings/customers/{self.customer.id}/block/',
            data=json.dumps({'action': 'block', 'reason': 'Repeated fake orders'}),
            content_type='application/json',
            **self._auth_headers(token)
        )
        self.assertEqual(ok_block.status_code, 200)
        self.assertTrue(ok_block.json()['customer']['is_blocked'])
        # Order history preserved
        self.assertEqual(ok_block.json()['customer']['orders_count'], 1)

        # Blocked customer cannot sign in
        blocked_login = self.client.post(
            '/api/auth/login/',
            data='{"identifier":"cust_test@example.com","password":"CustPass123"}',
            content_type='application/json'
        )
        self.assertEqual(blocked_login.status_code, 403)
        self.assertEqual(blocked_login.json()['code'], 'ACCOUNT_BLOCKED')

        # Blocked customer cannot place new orders
        blocked_order = self.client.post(
            '/api/orders/',
            data=json.dumps({
                'items': [{'product_id': self.product.id, 'quantity': 1}],
                'customer': {'email': 'cust_test@example.com', 'name': 'Ravi Verma', 'address': 'Hostel 2'}
            }),
            content_type='application/json'
        )
        self.assertEqual(blocked_order.status_code, 403)
        self.assertEqual(blocked_order.json()['code'], 'ACCOUNT_BLOCKED')

        # Unblock restores login
        ok_unblock = self.client.post(
            f'/api/admin/settings/customers/{self.customer.id}/block/',
            data=json.dumps({'action': 'unblock'}),
            content_type='application/json',
            **self._auth_headers(token)
        )
        self.assertEqual(ok_unblock.status_code, 200)
        self.assertFalse(ok_unblock.json()['customer']['is_blocked'])
        res_login_ok = self.client.post(
            '/api/auth/login/',
            data='{"identifier":"cust_test@example.com","password":"CustPass123"}',
            content_type='application/json'
        )
        self.assertEqual(res_login_ok.status_code, 200)

    def test_order_cancellation_restores_stock_and_preserves_history(self):
        import json
        token = self._login_admin()
        cancel_res = self.client.post(
            f'/api/admin/settings/orders/{self.order.order_number}/cancel/',
            data=json.dumps({'reason': 'Out of delivery coverage', 'refund_status': 'Initiated'}),
            content_type='application/json',
            **self._auth_headers(token)
        )
        self.assertEqual(cancel_res.status_code, 200)
        self.assertEqual(cancel_res.json()['restored_units'], 2)
        self.stock.refresh_from_db()
        self.assertEqual(self.stock.quantity, 12)
        self.order.refresh_from_db()
        self.assertEqual(self.order.status, 'Cancelled')
        self.assertEqual(self.order.refund_status, 'Initiated')

    def test_security_logs_immutable_and_csv_export(self):
        token = self._login_admin()
        # DELETE/POST/PUT must fail with 405 Method Not Allowed
        del_res = self.client.delete('/api/admin/settings/activity-logs/', **self._auth_headers(token))
        self.assertEqual(del_res.status_code, 405)

        get_res = self.client.get('/api/admin/settings/activity-logs/', **self._auth_headers(token))
        self.assertEqual(get_res.status_code, 200)
        self.assertGreaterEqual(get_res.json()['count'], 1)

        csv_res = self.client.get('/api/admin/settings/activity-logs/?export=csv', **self._auth_headers(token))
        self.assertEqual(csv_res.status_code, 200)
        self.assertIn('text/csv', csv_res['Content-Type'])

        sys_res = self.client.get('/api/admin/settings/system-info/', **self._auth_headers(token))
        self.assertEqual(sys_res.status_code, 200)
        self.assertEqual(sys_res.json()['system']['database_status'], 'Connected')
        self.assertNotIn('SECRET_KEY', str(sys_res.json()))

    def test_new_order_creates_live_admin_notification(self):
        import json
        token = self._login_admin()

        # Place new customer order
        ord_res = self.client.post(
            '/api/orders/',
            data=json.dumps({
                'items': [{'product_id': self.product.id, 'quantity': 1}],
                'customer': {'email': 'cust_test@example.com', 'name': 'Ravi Verma', 'address': 'Campus Block C'}
            }),
            content_type='application/json'
        )
        self.assertEqual(ord_res.status_code, 201)
        order_num = ord_res.json()['order_number']

        notif_res = self.client.get('/api/admin/notifications/', **self._auth_headers(token))
        self.assertEqual(notif_res.status_code, 200)
        data = notif_res.json()
        self.assertGreaterEqual(data['unread_count'], 1)
        matching = [n for n in data['notifications'] if n['reference_id'] == order_num]
        self.assertEqual(len(matching), 1)
        self.assertEqual(matching[0]['category'], 'new_order')
        self.assertFalse(matching[0]['is_read'])

        # Mark notification read
        mark_res = self.client.post(
            '/api/admin/notifications/mark-read/',
            data=json.dumps({'id': matching[0]['id']}),
            content_type='application/json',
            **self._auth_headers(token)
        )
        self.assertEqual(mark_res.status_code, 200)
        self.assertEqual(mark_res.json()['unread_count'], data['unread_count'] - 1)


class CustomerOrderCancellationTests(TestCase):
    def setUp(self):
        from authentication.models import Category, Product, Order, OrderItem
        self.customer = User.objects.create_user(
            username='cust_cancel',
            email='cust_cancel@example.com',
            password='Password123',
            first_name='Meera',
        )
        assign_role(self.customer, 'Customer')

        self.other_customer = User.objects.create_user(
            username='cust_other',
            email='cust_other@example.com',
            password='Password123',
            first_name='Other',
        )
        assign_role(self.other_customer, 'Customer')

        self.cat = Category.objects.create(name='Flowering Plants')
        self.product = Product.objects.create(
            name='Peace Lily',
            category=self.cat,
            price=350,
            reorder_level=5,
        )
        self.stock = self.product.stocks.first()
        self.stock.quantity = 10
        self.stock.save()

        self.Order = Order
        self.OrderItem = OrderItem

    def _login_customer(self, email='cust_cancel@example.com'):
        res = self.client.post(
            '/api/auth/login/',
            data=f'{{"identifier":"{email}","password":"Password123"}}',
            content_type='application/json'
        )
        self.assertEqual(res.status_code, 200)
        return res.json()['token']

    def test_customer_cancel_pending_order_restores_stock_once(self):
        import json
        token = self._login_customer()
        # Place real order (deducts 3 units from 10 -> 7)
        place_res = self.client.post(
            '/api/orders/',
            data=json.dumps({
                'items': [{'product_id': self.product.id, 'quantity': 3}],
                'customer': {'email': 'cust_cancel@example.com', 'name': 'Meera', 'address': 'Hostel A'}
            }),
            content_type='application/json',
            HTTP_AUTHORIZATION=f'Bearer {token}'
        )
        self.assertEqual(place_res.status_code, 201)
        order_num = place_res.json()['order_number']
        self.stock.refresh_from_db()
        self.assertEqual(self.stock.quantity, 7)

        # Missing reason rejected
        bad_res = self.client.post(
            f'/api/orders/{order_num}/cancel/',
            data=json.dumps({'reason': ''}),
            content_type='application/json',
            HTTP_AUTHORIZATION=f'Bearer {token}'
        )
        self.assertEqual(bad_res.status_code, 400)

        # Another customer cannot cancel
        other_tok = self._login_customer('cust_other@example.com')
        forbidden_res = self.client.post(
            f'/api/orders/{order_num}/cancel/',
            data=json.dumps({'reason': 'Ordered by mistake'}),
            content_type='application/json',
            HTTP_AUTHORIZATION=f'Bearer {other_tok}'
        )
        self.assertEqual(forbidden_res.status_code, 403)

        # Eligible Pending cancel succeeds and restores 3 units (7 -> 10)
        ok_res = self.client.post(
            f'/api/orders/{order_num}/cancel/',
            data=json.dumps({'reason': 'Ordered the wrong product'}),
            content_type='application/json',
            HTTP_AUTHORIZATION=f'Bearer {token}'
        )
        self.assertEqual(ok_res.status_code, 200)
        self.assertEqual(ok_res.json()['restored_units'], 3)
        self.stock.refresh_from_db()
        self.assertEqual(self.stock.quantity, 10)

        ord_obj = self.Order.objects.get(order_number=order_num)
        self.assertEqual(ord_obj.status, 'Cancelled')
        self.assertEqual(ord_obj.cancellation_reason, 'Ordered the wrong product')
        self.assertIsNotNone(ord_obj.cancelled_at)

        # Duplicate cancellation MUST fail and NOT restore stock again
        dup_res = self.client.post(
            f'/api/orders/{order_num}/cancel/',
            data=json.dumps({'reason': 'Ordered by mistake'}),
            content_type='application/json',
            HTTP_AUTHORIZATION=f'Bearer {token}'
        )
        self.assertEqual(dup_res.status_code, 400)
        self.stock.refresh_from_db()
        self.assertEqual(self.stock.quantity, 10)

    def test_customer_cannot_cancel_delivered_or_completed_orders(self):
        import json
        token = self._login_customer()
        for blocked_status in ['Out for Delivery', 'Delivered', 'Completed']:
            ord_obj = self.Order.objects.create(
                customer=self.customer,
                order_number=f'EHAAT-BLK-{blocked_status[:4].upper()}',
                total_amount=350,
                status=blocked_status,
                shipping_address='Campus'
            )
            self.OrderItem.objects.create(order=ord_obj, product=self.product, quantity=1, unit_price=350, subtotal=350)
            res = self.client.post(
                f'/api/orders/{ord_obj.order_number}/cancel/',
                data=json.dumps({'reason': 'Order taking too long'}),
                content_type='application/json',
                HTTP_AUTHORIZATION=f'Bearer {token}'
            )
            self.assertEqual(res.status_code, 400, f'Expected 400 for status {blocked_status}')
            ord_obj.refresh_from_db()
            self.assertEqual(ord_obj.status, blocked_status)

    def test_customer_can_cancel_until_shipped(self):
        import json
        token = self._login_customer()
        eligible_statuses = ['Order Placed', 'Confirmed', 'Preparing', 'Ready for Pickup', 'Shipped']
        for idx, elig_status in enumerate(eligible_statuses):
            ord_num = f'EHAAT-ELIG-{idx}'
            ord_obj = self.Order.objects.create(
                customer=self.customer,
                order_number=ord_num,
                total_amount=350,
                status=elig_status,
                shipping_address='Campus'
            )
            self.OrderItem.objects.create(order=ord_obj, product=self.product, quantity=1, unit_price=350, subtotal=350)
            res = self.client.post(
                f'/api/orders/{ord_num}/cancel/',
                data=json.dumps({'reason': 'Ordered by mistake'}),
                content_type='application/json',
                HTTP_AUTHORIZATION=f'Bearer {token}'
            )
            self.assertEqual(res.status_code, 200, f'Expected 200 for eligible status {elig_status}')
            self.assertEqual(res.json()['restored_units'], 1)
            ord_obj.refresh_from_db()
            self.assertEqual(ord_obj.status, 'Cancelled')
        self.stock.refresh_from_db()
        self.assertEqual(self.stock.quantity, 10 + len(eligible_statuses))


class ReportsAnalyticsTests(TestCase):
    def setUp(self):
        from authentication.models import Category, Product
        self.admin_user = User.objects.create_user(
            username='rep_admin',
            email='rep_admin@itm-ehaat.in',
            password='Password123',
            first_name='Reports',
            last_name='Admin',
            is_staff=True,
        )
        assign_role(self.admin_user, 'Admin')

        self.customer = User.objects.create_user(
            username='rep_cust',
            email='rep_cust@example.com',
            password='Password123',
            first_name='Kiran',
        )
        assign_role(self.customer, 'Customer')

        self.cat = Category.objects.create(name='Indoor Plants')
        self.prod_a = Product.objects.create(name='Monstera', category=self.cat, price=350, reorder_level=5)
        self.prod_b = Product.objects.create(name='Jade Plant', category=self.cat, price=150, reorder_level=5)
        self.stk_a = self.prod_a.stocks.first()
        self.stk_a.quantity = 20
        self.stk_a.save()
        self.stk_b = self.prod_b.stocks.first()
        self.stk_b.quantity = 4
        self.stk_b.save()

    def _login_admin(self):
        res = self.client.post(
            '/api/auth/admin/login/',
            data='{"email":"rep_admin@itm-ehaat.in","password":"Password123"}',
            content_type='application/json'
        )
        self.assertEqual(res.status_code, 200)
        return res.json()['token']

    def test_reports_require_admin_auth(self):
        res = self.client.get('/api/admin/reports/')
        self.assertEqual(res.status_code, 401)

    def test_reports_revenue_excludes_unpaid_cod_and_cancelled_no_duplicate_items(self):
        import json
        admin_tok = self._login_admin()

        # Order 1: Paid UPI multi-item order (2x 350 + 1x 150 = 850, free shipping >= 499)
        res1 = self.client.post(
            '/api/orders/',
            data=json.dumps({
                'items': [
                    {'product_id': self.prod_a.id, 'quantity': 2},
                    {'product_id': self.prod_b.id, 'quantity': 1},
                ],
                'payment_method': 'upi',
                'customer': {'email': 'rep_cust@example.com', 'name': 'Kiran', 'address': 'Campus'}
            }),
            content_type='application/json'
        )
        self.assertEqual(res1.status_code, 201)

        # Order 2: Pending COD order (1x 350 = 350, shipping 79 -> 429 pending)
        res2 = self.client.post(
            '/api/orders/',
            data=json.dumps({
                'items': [{'product_id': self.prod_a.id, 'quantity': 1}],
                'payment_method': 'cod',
                'customer': {'email': 'rep_cust@example.com', 'name': 'Kiran', 'address': 'Campus'}
            }),
            content_type='application/json'
        )
        self.assertEqual(res2.status_code, 201)

        # Order 3: Paid UPI order then Cancelled (1x 350 + 79 shipping = 429 refunded)
        res3 = self.client.post(
            '/api/orders/',
            data=json.dumps({
                'items': [{'product_id': self.prod_a.id, 'quantity': 1}],
                'payment_method': 'upi',
                'customer': {'email': 'rep_cust@example.com', 'name': 'Kiran', 'address': 'Campus'}
            }),
            content_type='application/json'
        )
        self.assertEqual(res3.status_code, 201)
        cancel_num = res3.json()['order_number']
        cancel_res = self.client.post(
            f'/api/orders/{cancel_num}/cancel/',
            data=json.dumps({'reason': 'Ordered by mistake', 'email': 'rep_cust@example.com'}),
            content_type='application/json'
        )
        self.assertEqual(cancel_res.status_code, 200)

        # Record 2 damaged plants on prod_a
        loss_res = self.client.post(
            '/api/admin/reports/stock-loss/',
            data=json.dumps({'product_id': self.prod_a.id, 'movement_type': 'damaged', 'quantity': 2, 'notes': 'Broken stem'}),
            content_type='application/json',
            HTTP_AUTHORIZATION=f'Bearer {admin_tok}'
        )
        self.assertEqual(loss_res.status_code, 201)

        rep = self.client.get('/api/admin/reports/?preset=today', HTTP_AUTHORIZATION=f'Bearer {admin_tok}')
        self.assertEqual(rep.status_code, 200)
        d = rep.json()

        self.assertEqual(d['overview']['total_revenue'], 850.0)
        self.assertEqual(d['overview']['pending_payments'], 429.0)
        self.assertEqual(d['overview']['total_orders'], 3)
        self.assertEqual(d['overview']['cancelled_orders'], 1)
        self.assertEqual(d['overview']['total_products_sold'], 4)
        self.assertEqual(len(d['inventory']['damaged_dead_records']), 1)
        self.assertEqual(len(d['inventory']['low_stock_products']), 1)

        xls = self.client.get('/api/admin/reports/?preset=today&export=excel', HTTP_AUTHORIZATION=f'Bearer {admin_tok}')
        self.assertEqual(xls.status_code, 200)
        self.assertIn('ms-excel', xls['Content-Type'])
