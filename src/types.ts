export interface Usuario {
  id: number;
  nombre: string;
  email: string;
  fechaCreacion: Date;
}

export interface RespuestaAPI<T> {
  success: boolean;
  data?: T;
  message: string;
}
