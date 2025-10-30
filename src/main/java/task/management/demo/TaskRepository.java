package task.management.demo;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface TaskRepository extends JpaRepository<Task, Long> {
    // JpaRepositoryを継承するだけで、基本的なCRUDメソッド（save, findAll, findById, deleteなど）が利用可能になります。
}