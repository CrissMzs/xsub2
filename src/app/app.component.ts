import { Component, OnInit, OnDestroy, ViewChild, ElementRef, Renderer2 } from "@angular/core";
import { CommonModule } from "@angular/common";
import { FormsModule } from "@angular/forms";

@Component({
  selector: "app-root",
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: "./app.component.html",
  styleUrl: "./app.component.css",
})
export class AppComponent implements OnInit, OnDestroy {
  paso: number = 1;
  n: number = 0;
  matriz: number[][] = [];
  currentI: number = 0;
  currentJ: number = 0;
  currentInputValue: number | null = null;
  soluciones: number[] = [];
  error: string = "";

  private intervalId: any;
  @ViewChild("background", { static: true }) background!: ElementRef;

  constructor(private renderer: Renderer2) {}

  ngOnInit() {
    this.intervalId = setInterval(() => this.createSquare(), 150);
  }

  ngOnDestroy() {
    if (this.intervalId) clearInterval(this.intervalId);
  }

  configurarN() {
    if (this.n > 0) {
      this.matriz = Array.from({ length: this.n }, () => Array(this.n + 1).fill(0));
      this.paso = 2;
      this.focusInput();
    }
  }

siguienteCoeficiente() {
    if (this.currentInputValue === null) return;
    
    // Guardar el valor en la matriz
    this.matriz[this.currentI][this.currentJ] = this.currentInputValue;
    this.currentInputValue = null;

    // Lógica de avance: J va de 0 hasta N (donde N es la columna b)
    if (this.currentJ < this.n) {
      this.currentJ++;
    } else {
      this.currentJ = 0;
      this.currentI++;
    }

    // Si I llega a N, terminamos la captura
    if (this.currentI === this.n) {
      this.paso = 3;
    } else {
      this.focusInput();
    }
  }

  resolver() {
    let m = JSON.parse(JSON.stringify(this.matriz));
    const n = this.n;
    try {
      for (let i = 0; i < n; i++) {
        let columna = i;
        for (let k = i + 1; k < n; k++) {
          if (Math.abs(m[k][i]) > Math.abs(m[columna][i])) columna = k;
        }
        [m[i], m[columna]] = [m[columna], m[i]];

        let pivote = m[i][i];
        if (Math.abs(pivote) < 1e-10) {
          if (Math.abs(m[i][n]) > 1e-10) throw new Error("Sistema Incompatible (Sin solución).");
          else throw new Error("Sistema Compatible Indeterminado (Infinitas soluciones).");
        }

        for (let j = i; j <= n; j++) m[i][j] /= pivote;
        for (let j = 0; j < n; j++) {
          if (i !== j) {
            let factor = m[j][i];
            for (let k = i; k <= n; k++) m[j][k] -= factor * m[i][k];
          }
        }
      }
      this.soluciones = m.map((row: any) => row[n]);
      this.error = "";
      this.paso = 4;
    } catch (e: any) {
      this.error = e.message;
      this.paso = 4;
    }
  }

  reiniciar() {
    this.paso = 1; this.n = 0; this.currentI = 0; this.currentJ = 0;
    this.soluciones = []; this.error = "";
  }

  createSquare() {
    if (!this.background) return;
    const square = this.renderer.createElement("span");
    const size = Math.random() * 4 + 2; 
    const leftPos = Math.random() * (window.innerWidth - 20);
    const topPos = Math.random() * window.innerHeight;

    this.renderer.setStyle(square, "width", `${size}px`);
    this.renderer.setStyle(square, "height", `${size}px`);
    this.renderer.setStyle(square, "top", `${topPos}px`);
    this.renderer.setStyle(square, "left", `${leftPos}px`);
    this.renderer.appendChild(this.background.nativeElement, square);

    setTimeout(() => {
      if (this.background) this.renderer.removeChild(this.background.nativeElement, square);
    }, 5000);
  }

focusInput() {
    setTimeout(() => {
      const el = document.getElementById('inputCoeficiente');
      if (el) el.focus();
    }, 50);
  }
}