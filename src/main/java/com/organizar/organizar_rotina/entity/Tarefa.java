package com.organizar.organizar_rotina.entity;

import com.fasterxml.jackson.annotation.JsonFormat;
import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;


//Representa os dados.
@Entity
@Table(name = "tarefas")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class Tarefa {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;


    @NotBlank(message = "O título é obrigatório")
    @Column(nullable = false)
    private  String titulo;


    private String descricao;


    @Column(name = "data_criacao")
    private LocalDateTime dataCriacao;

    private LocalDateTime dataConclusao;


    @Column(name = "data_tarefa")
    private LocalDate dataTarefa;


    @JsonFormat(pattern = "HH:mm")
    @Column(name = "horario_planejado")
    private LocalTime horarioPlanejado;


    @Column(nullable = false)
    private Boolean concluida = false;


    @Enumerated(EnumType.STRING)
    private Categoria categoria;


    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "usuario_id")
    private Usuario usuario;

}
