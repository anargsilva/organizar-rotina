
package com.organizar.organizar_rotina.repository;

import com.organizar.organizar_rotina.entity.Categoria;
import com.organizar.organizar_rotina.entity.Tarefa;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface TarefaRepository extends JpaRepository<Tarefa, Long> {

    // Métodos antigos, necessários para a TarefaService atual
    List<Tarefa> findByConcluidaTrue();

    List<Tarefa> findByConcluidaFalse();

    List<Tarefa> findByCategoria(Categoria categoria);

    // Métodos novos, para separar as tarefas por usuário
    List<Tarefa> findByUsuario_Id(Long usuarioId);

    List<Tarefa> findByUsuario_IdAndConcluidaTrue(Long usuarioId);

    List<Tarefa> findByUsuario_IdAndConcluidaFalse(Long usuarioId);

    List<Tarefa> findByUsuario_IdAndCategoria(
            Long usuarioId,
            Categoria categoria
    );

    Optional<Tarefa> findByIdAndUsuario_Id(Long id, Long usuarioId);
}
