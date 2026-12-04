from django.urls import path
from authentication import views

urlpatterns = [
    path('health/', views.health_check, name='health_check'),
    path('categories/', views.category_list, name='category_list'),
    path('categories/<int:pk>/', views.category_detail, name='category_detail'),
    path('products/', views.product_list, name='product_list'),
    path('products/<int:pk>/', views.product_detail, name='product_detail'),
    path('products/<int:pk>/toggle-stock/', views.product_toggle_stock, name='product_toggle_stock'),
    path('upload/', views.upload_image, name='upload_image'),
    path('inventory/summary/', views.inventory_summary, name='inventory_summary'),
    path('inventory/<int:pk>/update-stock/', views.inventory_quick_update, name='inventory_quick_update'),
    path('inventory/batch-restock/', views.inventory_batch_restock, name='inventory_batch_restock'),
    path('roles/', views.role_list, name='role_list'),

    # Cart endpoints (Server-side user-specific cart)
    path('cart/', views.cart_view, name='cart_view'),
    path('cart/items/', views.cart_add_item, name='cart_add_item'),
    path('cart/items/<int:item_id>/', views.cart_item_detail, name='cart_item_detail'),
    path('cart/items/<int:item_id>/delete/', views.cart_item_detail, name='cart_item_delete'),
    path('cart/clear/', views.cart_clear, name='cart_clear'),

    # Location & Pincode lookup
    path('pincode/<str:pincode>/', views.pincode_lookup, name='pincode_lookup'),

    # Customer orders
    path('orders/', views.create_order, name='create_order'),
    path('orders/<str:order_number>/', views.customer_order_detail, name='customer_order_detail'),
    path('orders/<str:order_number>/cancel/', views.customer_order_cancel, name='customer_order_cancel'),

    # Authentication endpoints
    path('auth/register/', views.register_user, name='register_user'),
    path('auth/login/', views.login_user, name='login_user'),
    path('auth/forgot-password/', views.forgot_password, name='forgot_password'),
    path('auth/reset-password/', views.reset_password, name='reset_password'),
    path('auth/logout/', views.logout_user, name='logout_user'),
    path('auth/me/', views.current_user, name='current_user'),
    path('auth/profile/', views.customer_profile, name='customer_profile'),

    # Admin portal authentication & dashboard
    path('auth/admin/login/', views.admin_login, name='admin_login'),
    path('auth/admin/verify/', views.admin_verify, name='admin_verify'),
    path('auth/admin/logout/', views.admin_logout, name='admin_logout'),
    path('auth/admin/dashboard-stats/', views.admin_dashboard_stats, name='admin_dashboard_stats'),
    path('admin/search/', views.admin_global_search, name='admin_global_search'),
    path('admin/orders/', views.admin_orders_list, name='admin_orders_list'),
    path('admin/orders/<str:pk>/', views.admin_order_detail, name='admin_order_detail'),
    path('admin/orders/<str:pk>/delete/', views.admin_order_delete, name='admin_order_delete'),
    path('admin/orders/<str:pk>/update-status/', views.admin_order_update_status, name='admin_order_update_status'),
    path('admin/customers/', views.admin_customers_list, name='admin_customers_list'),
    path('admin/customers/<int:pk>/', views.admin_customer_detail, name='admin_customer_detail'),
    path('admin/customers/<int:pk>/delete/', views.admin_customer_delete, name='admin_customer_delete'),
    path('admin/customers/<int:pk>/toggle-status/', views.admin_customer_toggle_status, name='admin_customer_toggle_status'),
    path('admin/customers/create/', views.admin_customer_create, name='admin_customer_create'),

    # Admin Settings, Security & Audit Logs
    path('admin/settings/', views.admin_settings_config, name='admin_settings_config'),
    path('admin/settings/profile/', views.admin_settings_profile, name='admin_settings_profile'),
    path('admin/settings/change-password/', views.admin_settings_change_password, name='admin_settings_change_password'),
    path('admin/settings/sessions/', views.admin_settings_sessions, name='admin_settings_sessions'),
    path('admin/settings/sessions/logout-others/', views.admin_settings_logout_other_sessions, name='admin_settings_logout_other_sessions'),
    path('admin/settings/customers/lookup/', views.admin_settings_customer_lookup, name='admin_settings_customer_lookup'),
    path('admin/settings/customers/<int:pk>/block/', views.admin_settings_customer_block, name='admin_settings_customer_block'),
    path('admin/settings/orders/lookup/', views.admin_settings_order_lookup, name='admin_settings_order_lookup'),
    path('admin/settings/orders/<str:pk>/cancel/', views.admin_settings_order_cancel, name='admin_settings_order_cancel'),
    path('admin/settings/orders/<str:pk>/refund-status/', views.admin_settings_order_refund, name='admin_settings_order_refund'),
    path('admin/settings/activity-logs/', views.admin_settings_activity_logs, name='admin_settings_activity_logs'),
    path('admin/settings/system-info/', views.admin_settings_system_info, name='admin_settings_system_info'),
    path('admin/notifications/', views.admin_notifications_list, name='admin_notifications_list'),
    path('admin/notifications/mark-read/', views.admin_notifications_mark_read, name='admin_notifications_mark_read'),
    path('admin/reports/', views.admin_reports_summary, name='admin_reports_summary'),
    path('admin/reports/stock-loss/', views.admin_record_stock_loss, name='admin_record_stock_loss'),

    # Backward-compatible OTP endpoints (deprecated)
    path('auth/send-otp/', views.send_otp, name='send_otp'),
    path('auth/verify-otp/', views.verify_otp, name='verify_otp'),
]



