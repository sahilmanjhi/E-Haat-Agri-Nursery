from django.db import migrations


def backfill_payment_transactions(apps, schema_editor):
    Order = apps.get_model('authentication', 'Order')
    PaymentTransaction = apps.get_model('authentication', 'PaymentTransaction')
    existing_order_ids = set(PaymentTransaction.objects.values_list('order_id', flat=True))
    for ord_obj in Order.objects.exclude(pk__in=existing_order_ids).iterator():
        is_cancelled = (ord_obj.status or '').strip().lower() == 'cancelled'
        tx_status = 'Refunded' if is_cancelled else (ord_obj.payment_status or 'Paid')
        tx = PaymentTransaction.objects.create(
            transaction_id=f'TXN-HIST-{ord_obj.pk}',
            order=ord_obj,
            customer_id=ord_obj.customer_id,
            amount=ord_obj.total_amount or 0,
            payment_method=ord_obj.payment_method or 'Online',
            status=tx_status,
            notes=f'Payment record for Order {ord_obj.order_number}',
        )
        if ord_obj.created_at:
            PaymentTransaction.objects.filter(pk=tx.pk).update(created_at=ord_obj.created_at)


def noop_reverse(apps, schema_editor):
    pass


class Migration(migrations.Migration):

    dependencies = [
        ('authentication', '0023_order_payment_method_order_payment_status_and_more'),
    ]

    operations = [
        migrations.RunPython(backfill_payment_transactions, noop_reverse),
    ]
