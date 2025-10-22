<?php

namespace App\Http\Resources;


use Illuminate\Http\Resources\Json\JsonResource;

class ProductResource extends JsonResource
{

    public function toArray($request)
    {
        return [
            'id'           => $this->id,
            'name'         => $this->name,
            'description'  => $this->description,
            'price'        => (float) $this->price,
            'image_path'   => $this->image_path,     // original path (optional)
            'image_url'    => $this->image_url,      // accessor (full URL)
        ];
    }
}
