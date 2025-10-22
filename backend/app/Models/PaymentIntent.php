<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class PaymentIntent extends Model
{
    use HasFactory;

    protected $fillable = [
        'order_id',
        'client_secret',
        'payment_status',
    ];

    
    // Relationship with order
    public function order()
    {
        return $this->belongsTo(Order::class);
    }
}
