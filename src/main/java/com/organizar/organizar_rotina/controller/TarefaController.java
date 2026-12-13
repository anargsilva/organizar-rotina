
package com.organizar.organizar_rotina.controller;

import com.organizar.organizar_rotina.dto.TarefaRequest;
import com.organizar.organizar_rotina.dto.TarefaResponse;
import com.organizar.organizar_rotina.entity.Categoria;
import com.organizar.organizar_rotina.service.TarefaService;
import jakarta.validation.Valid;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/tarefas")
public class TarefaController {

    private final TarefaService tarefaService;

    public TarefaController(TarefaService tarefaService) {
        this.tarefaService = tarefaService;
    }

    @PostMapping
    public TarefaResponse criar(
            @Valid @RequestBody TarefaRequest dados,
            Authentication authentication) {
        return tarefaService.criar(dados, authentication.getName());
    }

    @GetMapping
    public List<TarefaResponse> listar(Authentication authentication) {
        return tarefaService.listar(authentication.getName());
    }

    @GetMapping("/concluidas")
    public List<TarefaResponse> listarConcluidas(Authentication authentication) {
        return tarefaService.listarConcluidas(authentication.getName());
    }

    @GetMapping("/pendentes")
    public List<TarefaResponse> listarPendentes(Authentication authentication) {
        return tarefaService.listarPendentes(authentication.getName());
    }

    @GetMapping("/categoria/{categoria}")
    public List<TarefaResponse> listarPorCategoria(
            @PathVariable Categoria categoria,
            Authentication authentication) {
        return tarefaService.listarPorCategoria(
                categoria, authentication.getName());
    }

    @GetMapping("/{id}")
    public Optional<TarefaResponse> buscarPorId(
            @PathVariable Long id,
            Authentication authentication) {
        return tarefaService.buscarPorId(id, authentication.getName());
    }

    @PutMapping("/{id}")
    public TarefaResponse atualizar(
            @PathVariable Long id,
            @Valid @RequestBody TarefaRequest dados,
            Authentication authentication) {
        return tarefaService.atualizar(
                id, dados, authentication.getName());
    }

    @PutMapping("/{id}/concluir")
    public TarefaResponse concluir(
            @PathVariable Long id,
            Authentication authentication) {
        return tarefaService.concluir(id, authentication.getName());
    }

    @PutMapping("/{id}/desconcluir")
    public TarefaResponse desconcluir(
            @PathVariable Long id,
            Authentication authentication) {
        return tarefaService.desconcluir(id, authentication.getName());
    }

    @DeleteMapping("/{id}")
    public void excluir(
            @PathVariable Long id,
            Authentication authentication) {
        tarefaService.excluir(id, authentication.getName());
    }
}
