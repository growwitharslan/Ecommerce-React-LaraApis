<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Order extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id',
        'total_amount',
        'status',
    ];

    protected $casts = [
        'total_amount' => 'decimal:2',
    ];

    // Order has many items
    public function items()
    {
        return $this->hasMany(OrderItem::class);
    }

    // Order belongs to user
    public function user()
    {
        return $this->belongsTo(User::class);
    }

    // Payment intent (optional)
    public function paymentIntent()
    {
        return $this->hasOne(PaymentIntent::class);
    }
}
