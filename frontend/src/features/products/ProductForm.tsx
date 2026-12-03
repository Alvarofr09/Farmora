import { zodResolver } from "@hookform/resolvers/zod";
import {
    productSchema,
    type ProductFormInput,
    type ProductFormValues,
} from "../../schemas/product";
import { useForm } from "react-hook-form";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { createProduct, updateProduct, type Product } from "../../api/products";
import axios from "axios";
import { AlertCircle, LoaderCircle, Pencil, Plus, Save, X } from "lucide-react";
import { FormField } from "../../components/ui/FormField";
import { getErrorMessage, isConflict } from "../../lib/errors";
import { useEffect, useRef } from "react";

const empty: ProductFormInput = {
	name: "",
	national_code: "",
	price: "",
	stock: 0,
};

type ProductFormProps = {
	product: Product | null;
	onDone: () => void;
}

function toFormValues(product: Product | null): ProductFormInput {
	if(!product) return empty;

	return {
		name: product.name,
		national_code: product.national_code,
		price: String(product.price),
		stock: Number(product.stock),
	};
}

export function ProductForm({ product, onDone }: ProductFormProps) {
	const containerRef = useRef<HTMLDivElement>(null);

	const qc = useQueryClient();

	const {
			register,
			handleSubmit,
			reset,
			setFocus,
			setError,
			formState: { errors },
		} = useForm<ProductFormInput, unknown, ProductFormValues>({
			resolver: zodResolver(productSchema),
			defaultValues: toFormValues(product),
			mode: "onTouched",
		});

	useEffect(() => {
		if(!product) return;
		containerRef.current?.scrollIntoView({behavior: "smooth", block: "start"});
		setFocus("name");
	}, [product, setFocus]);
	// Actualizar listado
    const refresh = () =>
        qc.invalidateQueries({ queryKey: ["products"] });

	// Crear / actualizar producto
    const save = useMutation({
        mutationFn: (values: ProductFormValues) =>
            product
                ? updateProduct(product.id, values)
                : createProduct(values),

        onSuccess: () => {
            refresh();
            reset(empty);
            onDone();
        },

        onError: (error) => {
            if (
                axios.isAxiosError(error) &&
                error.response?.status === 409
            ) {
                setError("national_code", {
                    type: "server",
                    message:
                        error.response.data?.error ??
                        "Este código nacional ya existe",
                });
            }
        },
    });

    // Error general
    const saveError =
        save.isError && !isConflict(save.error)
            ? getErrorMessage(save.error, "No se ha podido guardar el producto")
            : null;


	// Enviar formulario
	const onSubmit = (values: ProductFormValues) => {
		save.mutate(values);
	};

	return (
		<div ref={containerRef} className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

			<div className="flex items-center gap-3 border-b border-slate-100 px-6 py-5">

				<div className={`flex h-10 w-10 items-center justify-center rounded-xl ${
					product
						? "bg-amber-50 text-amber-600"
						: "bg-blue-50 text-blue-600"
				}`}>
					{product ? <Pencil size={19} /> : <Plus size={21} />}
				</div>

				<div>
					<h2 className="font-semibold text-slate-900">
						{product ? "Editar producto" : "Nuevo producto"}
					</h2>
					<p className="text-xs text-slate-500">
						{product
							? "Modifica los datos del producto seleccionado."
							: "Introduce los datos para añadir un producto al inventario."}
					</p>
				</div>

			</div>

			<form
				onSubmit={handleSubmit(onSubmit)}
				noValidate
				className="space-y-5 p-6"
			>

				<div className="grid grid-cols-1 gap-5 md:grid-cols-2">

					{/* NOMBRE */}
					<FormField
						id="name"
						label="Nombre del producto"
						type="text"
						placeholder="Ej. Paracetamol 1g"
						error={errors.name?.message}
						{...register("name")}
					/>


					{/* CN */}
					<FormField
						id="national_code"
						label="Código nacional (CN)"
						type="text"
						placeholder="Ej. 123456"
						error={errors.national_code?.message}
						{...register("national_code")}
					/>

					{/* PRECIO */}
					<FormField
						id="price"
						label="Precio"
						type="number"
						step="0.01"
						placeholder="0.00"
						suffix="€"
						error={errors.price?.message}
						{...register("price")}
					/>

					{/* STOCK */}
					<FormField
						id="stock"
						label="Stock"
						type="number"
						placeholder="0"
						error={errors.stock?.message}
						{...register("stock", { valueAsNumber: true })}
					/>

				</div>

				{/* ERROR GENERAL */}
				{saveError && (
					<div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
						<AlertCircle size={17} />
						{saveError}
					</div>
				)}

				{/* BOTONES */}
				<div className="flex flex-col-reverse justify-end gap-3 border-t border-slate-100 pt-5 sm:flex-row">

					{product && (
						<button
							type="button"
							onClick={onDone}
							className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-medium text-slate-600 transition hover:bg-slate-50"
						>
							<X size={17} />
							Cancelar
						</button>
					)}

					<button
						type="submit"
						disabled={save.isPending}
						className="flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-2.5 text-sm font-semibold text-white shadow-sm shadow-blue-200 transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
					>
						{save.isPending ? (
							<LoaderCircle size={17} className="animate-spin" />
						) : product ? (
							<Save size={17} />
						) : (
							<Plus size={18} />
						)}

						{save.isPending
							? "Guardando..."
							: product
								? "Guardar cambios"
								: "Crear producto"}
					</button>

				</div>

			</form>
		</div>
	)
}