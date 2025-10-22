<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Str;

class Product extends Model
{
    protected $fillable = ['name', 'description', 'price', 'image_path'];

    protected $casts = [
        'price' => 'decimal:2',
    ];

    // Product has many order items
    public function orderItems()
    {
        return $this->hasMany(OrderItem::class);
    }

    // Accessor: full image URL (works with storage:link)
    public function getImageUrlAttribute(): ?string
    {
        if (!$this->image_path) return null;

        // if stored via Storage::disk('public')->put(...)
        if (!Str::startsWith($this->image_path, ['http://', 'https://'])) {
            return asset('/' . ltrim($this->image_path, '/'));
        }
        return $this->image_path;
    }
}
